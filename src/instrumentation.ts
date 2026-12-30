import { validateEnv } from "./app/api/(common)/config/env.config";

export function register(): void {
  validateEnv();
}
