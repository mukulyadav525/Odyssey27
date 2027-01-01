import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ENV } from "@/app/api/(common)/config/env.config";
import { createRateLimit } from "@/app/api/(common)/middleware/request.middleware";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import {
  AUTH_FLOW_SECONDS, SESSION_SECONDS, endUserSession, finishGoogleSignIn,
  readUserSession, startGoogleSignIn,
} from "./users.services";
import { AUTH_SECRET, CALLBACK_QUERY, type UserAccount } from "./users.types";

const SECURE_COOKIE = ENV.passesOrigin?.startsWith("https:") ?? false;
const COOKIE_PREFIX = SECURE_COOKIE ? "__Host-" : "";
const SESSION_COOKIE = `${COOKIE_PREFIX}odyssey-pass`;
const STATE_COOKIE = `${COOKIE_PREFIX}odyssey-pass-state`;
const STAFF_COOKIE = `${COOKIE_PREFIX}odyssey-staff-return`;
const LIMIT_AUTH = createRateLimit(600, 30);

function setCookie(response: NextResponse, name: string, value: string, maxAge: number): void {
  response.cookies.set(name, value, { maxAge, httpOnly: true, sameSite: "lax", secure: SECURE_COOKIE, path: "/" });
}

function redirect(location: string): NextResponse {
  return new NextResponse(null, {
    status: 303, headers: { Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

export async function getUserSession(): Promise<{ account: UserAccount; hash: string } | null> {
  const session = AUTH_SECRET.safeParse((await cookies()).get(SESSION_COOKIE)?.value);
  return session.success ? readUserSession(session.data) : null;
}

export async function getUserAccount(): Promise<UserAccount | null> {
  return (await getUserSession())?.account ?? null;
}

export async function handleUserAuth(request: Request, path: string[]): Promise<Response | null> {
  if (path[0] !== "auth") return null;
  const route = path.join("/");
  const limited = LIMIT_AUTH(request);
  if (limited) return limited;
  const jar = await cookies();
  const previous = AUTH_SECRET.safeParse(jar.get(SESSION_COOKIE)?.value).data;

  if (request.method === "GET" && route === "auth/google") {
    const staff = new URL(request.url).searchParams.get("next") === "mvp";
    let flow: Awaited<ReturnType<typeof startGoogleSignIn>>;
    try { flow = await startGoogleSignIn(); }
    catch (error) {
      if (staff) return redirect("/mvp?auth=unavailable");
      throw error;
    }
    const { state, url } = flow;
    const response = redirect(url);
    setCookie(response, STATE_COOKIE, state, AUTH_FLOW_SECONDS);
    setCookie(response, STAFF_COOKIE, staff ? state : "", staff ? AUTH_FLOW_SECONDS : 0);
    return response;
  }
  if (request.method === "GET" && route === "auth/google/callback") {
    const query = CALLBACK_QUERY.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    const staff = Boolean(jar.get(STAFF_COOKIE)?.value && jar.get(STAFF_COOKIE)?.value === jar.get(STATE_COOKIE)?.value);
    let response: NextResponse;
    try {
      if (!query.success || query.data.state !== jar.get(STATE_COOKIE)?.value) throw ApiError.badRequest("Start Google sign-in again.");
      const session = await finishGoogleSignIn(query.data.state, query.data.code, previous);
      response = redirect(staff ? "/mvp" : "/my-passes");
      setCookie(response, SESSION_COOKIE, session.token, SESSION_SECONDS);
    } catch (error) {
      const reason = error instanceof ApiError && error.statusCode === 409 ? "account"
        : error instanceof ApiError && error.statusCode === 503 ? "unavailable" : "failed";
      response = redirect(`${staff ? "/mvp" : "/my-passes"}?auth=${reason}`);
    }
    setCookie(response, STATE_COOKIE, "", 0);
    setCookie(response, STAFF_COOKIE, "", 0);
    return response;
  }
  if (request.method === "POST" && route === "auth/logout") {
    await endUserSession(previous);
    const next = new URL(request.url).searchParams.get("next");
    const response = redirect(next === "mvp" ? "/mvp" : next === "landing" ? "/" : "/my-passes");
    setCookie(response, SESSION_COOKIE, "", 0);
    return response;
  }
  throw ApiError.notFound("Sign-in route unavailable.");
}
