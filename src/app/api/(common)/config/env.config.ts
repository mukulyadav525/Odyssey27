export const ENV = {
  databaseUrl: process.env.TURSO_DATABASE_URL,
  databaseToken: process.env.TURSO_AUTH_TOKEN,
  passesClientId: process.env.PASSES_GOOGLE_CLIENT_ID?.trim(),
  passesClientSecret: process.env.PASSES_GOOGLE_CLIENT_SECRET?.trim(),
  passesOrigin: process.env.PASSES_ORIGIN?.trim(),
  production: process.env.NODE_ENV === "production",
  contactFormKey: process.env.W3FORM_KEY?.trim() ?? "",
};

export function validateEnv(): void {
  if (ENV.databaseToken && !ENV.databaseUrl) throw new Error("Set TURSO_DATABASE_URL to use the database token.");
  if (ENV.passesClientId || ENV.passesClientSecret) {
    if (!ENV.passesClientId || !ENV.passesClientSecret || !ENV.passesOrigin || !ENV.databaseUrl) {
      throw new Error("Complete the pass sign-in configuration.");
    }
    const origin = new URL(ENV.passesOrigin);
    if (origin.origin !== ENV.passesOrigin || (origin.protocol !== "https:" && origin.protocol !== "http:")
      || (origin.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname))) {
      throw new Error("Set PASSES_ORIGIN to an HTTPS site origin or a local test origin.");
    }
  }
}
