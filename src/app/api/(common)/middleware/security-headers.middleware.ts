import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import helmet from "helmet";
import { ENV } from "../config/env.config";

export function getSecurityHeaders(
  api: boolean,
): { key: string; value: string }[] {
  const request = new IncomingMessage(new Socket());
  const response = new ServerResponse(request);
  helmet({
    contentSecurityPolicy: api
      ? {
          directives: {
            defaultSrc: ["'none'"],
            upgradeInsecureRequests: ENV.production ? [] : null,
          },
        }
      : false,
    strictTransportSecurity: ENV.production,
    // Not "no-referrer": with it, browsers send "Origin: null" when a form such as Sign out is submitted,
    // and checkOrigin refuses that. Other sites still get no referrer.
    referrerPolicy: { policy: "same-origin" },
  })(request, response, (error?: unknown): void => {
    if (error) throw error;
  });
  return response
    .getHeaderNames()
    .map((key) => ({ key, value: String(response.getHeader(key)) }));
}
