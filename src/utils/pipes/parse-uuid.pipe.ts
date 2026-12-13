import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { z } from "zod";

const uuidSchema = z.string().uuid();

@Injectable()
export class ParseUuidPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const parsed = uuidSchema.safeParse(value);
    if (!parsed.success) {
      throw new BadRequestException("Invalid UUID parameter");
    }
    return parsed.data;
  }
}
