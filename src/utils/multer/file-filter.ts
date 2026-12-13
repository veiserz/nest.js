import { BadRequestException } from "@nestjs/common";
import type { Options as MulterOptions } from "multer";

export const DEFAULT_ALLOWED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export function createMimeTypeFilter(
  allowedMimeTypes: string[] = DEFAULT_ALLOWED_IMAGE_MIMES,
): NonNullable<MulterOptions["fileFilter"]> {
  return (_req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      callback(
        new BadRequestException(
          `Unsupported file type '${file.mimetype}'. Allowed: ${allowedMimeTypes.join(", ")}`,
        ),
      );
      return;
    }

    callback(null, true);
  };
}
