import { z } from "zod";
import ApiError from "./api-error.utils";
import { apiError } from "./http.utils";
import { checkOrigin, createRateLimit } from "../middleware/request.middleware";

type RouteContext = { params: Promise<{ path: string[] }> };
type Controller = (request: Request, path: string[]) => Promise<Response | null>;
type StaffMiddleware = (request: Request, path: string[], run: () => Promise<Response>) => Promise<Response>;

const RECORD_ID = z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int());
const PUBLIC_LIMIT = createRateLimit(6000, 1200);
const STAFF_LIMIT = createRateLimit(600, 120);
const ROUTE_PATH = z.array(z.string().regex(/^[^/]+$/)).min(1);

export function parseRecordId(value: string | undefined, minimum: number = 1): number {
  const result = RECORD_ID.safeParse(value);
  if (!result.success || result.data < minimum) throw ApiError.notFound("Record unavailable.");
  return result.data;
}

export function handleRequest(
  controllers: readonly Controller[], staff?: StaffMiddleware,
): (request: Request, context: RouteContext) => Promise<Response> {
  return async (request, context): Promise<Response> => {
    try {
      checkOrigin(request);
      const limited = (staff ? STAFF_LIMIT : PUBLIC_LIMIT)(request);
      if (limited) return limited;
      const parsed = ROUTE_PATH.safeParse((await context.params).path);
      if (!parsed.success) throw ApiError.notFound("Route unavailable.");
      const dispatch = async (): Promise<Response> => {
        for (const controller of controllers) {
          const response = await controller(request, parsed.data);
          if (response) return response;
        }
        throw ApiError.notFound("Route unavailable.");
      };
      return staff ? await staff(request, parsed.data, dispatch) : await dispatch();
    } catch (error) {
      return apiError(error);
    }
  };
}
