import { z } from "zod";

const booleanFromEnv = z
  .enum(["true", "false", "1", "0"])
  .optional()
  .transform((val) => val === "true" || val === "1");

export const envSchema = z
  .object({
    // Application
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    APP_NAME: z.string().min(1).default("nestjs-event-driven-app"),
    HOST: z.string().min(1).default("0.0.0.0"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),

    // PostgreSQL (TypeORM)
    POSTGRES_HOST: z.string().min(1).default("127.0.0.1"),
    POSTGRES_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
    POSTGRES_USER: z.string().min(1).default("app"),
    POSTGRES_PASSWORD: z.string().default("app"),
    POSTGRES_DB: z.string().min(1).default("app_db"),
    POSTGRES_SSL: booleanFromEnv,
    POSTGRES_LOGGING: booleanFromEnv,

    // Redis
    REDIS_URL: z.string().optional(),
    REDIS_HOST: z.string().min(1).default("127.0.0.1"),
    REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),
    REDIS_PASSWORD: z.string().optional(),
    REDIS_DB: z.coerce.number().int().min(0).max(15).default(0),
    REDIS_KEY_PREFIX: z.string().default(""),

    // RabbitMQ
    RABBITMQ_URL: z.string().min(1).default("amqp://guest:guest@127.0.0.1:5672"),
    RABBITMQ_EXCHANGE: z.string().min(1).default("app.events"),
    RABBITMQ_PREFETCH: z.coerce.number().int().min(1).max(1000).default(10),

    // Elasticsearch
    ELASTICSEARCH_NODE: z.string().min(1).default("http://127.0.0.1:9200"),
    ELASTICSEARCH_USERNAME: z.string().optional(),
    ELASTICSEARCH_PASSWORD: z.string().optional(),

    // JWT
    JWT_ACCESS_SECRET: z
      .string()
      .min(16)
      .default("dev-only-access-secret-change-in-prod"),
    JWT_ACCESS_EXPIRES_IN: z.string().min(1).default("15m"),
    JWT_REFRESH_SECRET: z
      .string()
      .min(16)
      .default("dev-only-refresh-secret-change-in-prod"),
    JWT_REFRESH_EXPIRES_IN: z.string().min(1).default("7d"),

    // Winston Logger
    LOG_LEVEL: z
      .enum(["error", "warn", "info", "http", "verbose", "debug", "silly"])
      .default("info"),

    // Swagger
    SWAGGER_ENABLED: z
      .enum(["true", "false", "1", "0"])
      .default("true")
      .transform((val) => val === "true" || val === "1"),
    SWAGGER_PATH: z.string().min(1).default("docs"),

    // Multer / Uploads
    UPLOAD_MAX_FILE_SIZE_BYTES: z.coerce
      .number()
      .int()
      .positive()
      .default(5 * 1024 * 1024),
    UPLOAD_DEST: z.string().min(1).default("./uploads"),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production") {
      if (env.JWT_ACCESS_SECRET.startsWith("dev-only-")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["JWT_ACCESS_SECRET"],
          message: "JWT_ACCESS_SECRET must be explicitly set in production",
        });
      }
      if (env.JWT_REFRESH_SECRET.startsWith("dev-only-")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["JWT_REFRESH_SECRET"],
          message: "JWT_REFRESH_SECRET must be explicitly set in production",
        });
      }
    }
  });

export type EnvVariables = z.infer<typeof envSchema>;
