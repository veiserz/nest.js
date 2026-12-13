import { ApiProperty } from "@nestjs/swagger";
import { z } from "zod";

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(100),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export class RegisterDto implements RegisterInput {
  @ApiProperty({ type: String, format: "email", example: "dev@example.com" })
  email!: string;

  @ApiProperty({ type: String, minLength: 8, example: "StrongPass123!" })
  password!: string;

  @ApiProperty({ type: String, minLength: 2, example: "Ali Rezaei" })
  fullName!: string;
}
