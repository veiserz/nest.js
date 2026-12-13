import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { extname, resolve } from "node:path";
import { diskStorage, type Options as MulterOptions } from "multer";
import { config } from "../../infrastructure/setup/config/config.js";
import {
  createMimeTypeFilter,
  DEFAULT_ALLOWED_IMAGE_MIMES,
} from "./file-filter.js";

export interface UploadConfigOptions {
  subDir?: string;
  maxSizeBytes?: number;
  allowedMimeTypes?: string[];
}

export function createMulterOptions(
  options: UploadConfigOptions = {},
): MulterOptions {
  const destinationDir = resolve(config.upload.dest, options.subDir ?? "");
  mkdirSync(destinationDir, { recursive: true });

  return {
    storage: diskStorage({
      destination: (_req, _file, cb) => {
        cb(null, destinationDir);
      },
      filename: (_req, file, cb) => {
        const extension = extname(file.originalname).toLowerCase();
        cb(null, `${randomUUID()}${extension}`);
      },
    }),
    limits: {
      fileSize: options.maxSizeBytes ?? config.upload.maxFileSizeBytes,
    },
    fileFilter: createMimeTypeFilter(
      options.allowedMimeTypes ?? DEFAULT_ALLOWED_IMAGE_MIMES,
    ),
  };
}
