import { z } from "zod";

export const ErrorResponseSchema = z.object({
  success: z.literal(false),
  statusCode: z.number().int(),
  code: z.string(),
  message: z.string(),
  path: z.string(),
  correlationId: z.string().nullable(),
  timestamp: z.string(),
  details: z.unknown().optional(),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
