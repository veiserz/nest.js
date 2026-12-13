import "dotenv/config";
import { envSchema, type EnvVariables } from "./env.schema.js";

function loadAndValidateEnv(): EnvVariables {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const formattedErrors = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid environment configuration:\n${formattedErrors}`);
  }

  return parsed.data;
}

const env = loadAndValidateEnv();

export const config = Object.freeze({
  app: Object.freeze({
    env: env.NODE_ENV,
    isProduction: env.NODE_ENV === "production",
    name: env.APP_NAME,
    host: env.HOST,
    port: env.PORT,
  }),

  postgres: Object.freeze({
    host: env.POSTGRES_HOST,
    port: env.POSTGRES_PORT,
    username: env.POSTGRES_USER,
    password: env.POSTGRES_PASSWORD,
    database: env.POSTGRES_DB,
    ssl: env.POSTGRES_SSL,
    logging: env.POSTGRES_LOGGING,
  }),

  redis: Object.freeze({
    url: env.REDIS_URL,
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
    db: env.REDIS_DB,
    keyPrefix: env.REDIS_KEY_PREFIX,
  }),

  rabbitmq: Object.freeze({
    url: env.RABBITMQ_URL,
    exchange: env.RABBITMQ_EXCHANGE,
    prefetchCount: env.RABBITMQ_PREFETCH,
  }),

  elasticsearch: Object.freeze({
    node: env.ELASTICSEARCH_NODE,
    username: env.ELASTICSEARCH_USERNAME,
    password: env.ELASTICSEARCH_PASSWORD,
  }),

  jwt: Object.freeze({
    accessSecret: env.JWT_ACCESS_SECRET,
    accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshSecret: env.JWT_REFRESH_SECRET,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  }),

  logger: Object.freeze({
    level: env.LOG_LEVEL,
  }),

  swagger: Object.freeze({
    enabled: env.SWAGGER_ENABLED,
    path: env.SWAGGER_PATH,
  }),

  upload: Object.freeze({
    maxFileSizeBytes: env.UPLOAD_MAX_FILE_SIZE_BYTES,
    dest: env.UPLOAD_DEST,
  }),
} as const);

export type AppConfig = typeof config;
