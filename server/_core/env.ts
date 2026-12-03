const isProduction = process.env.NODE_ENV === "production";
const DEV_FALLBACK_SECRET = "codebloom-dev-secret-not-for-production-use";

function readJwtSecret() {
  const secret = process.env.JWT_SECRET ?? "";
  if (secret.length >= 32) return secret;
  if (isProduction) {
    // Failing loudly is safer than signing real sessions with a guessable key.
    throw new Error("JWT_SECRET must be set (at least 32 characters) in production");
  }
  if (secret) console.warn("[Env] JWT_SECRET is shorter than 32 characters");
  return secret || DEV_FALLBACK_SECRET;
}

export const ENV = {
  isProduction,
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret: readJwtSecret(),
};
