import { HttpException, HttpStatus } from "@nestjs/common";

export class BaseDomainException extends HttpException {
  constructor(
    public readonly errorCode: string,
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
    public readonly details?: unknown,
  ) {
    super(
      {
        code: errorCode,
        message,
        details,
      },
      statusCode,
    );
  }
}
