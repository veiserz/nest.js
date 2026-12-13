import { ApiProperty } from "@nestjs/swagger";
import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export class LoginDto implements LoginInput {
  @ApiProperty({ type: String, format: "email", example: "dev@example.com" })
  email!: string;

  @ApiProperty({ type: String, minLength: 8, example: "StrongPass123!" })
  password!: string;
}
