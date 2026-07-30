import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import {
  DomainException,
  NotFoundDomainException,
} from '../domain/domain.exception';

/**
 * Dịch lỗi NGHIỆP VỤ (DomainException) sang HTTP response.
 *
 * Đây là mắt xích giúp domain layer không cần biết gì về HTTP:
 * domain chỉ ném DomainException với message nghiệp vụ,
 * tầng presentation quyết định status code tương ứng.
 *
 *  - NotFoundDomainException → 404
 *  - DomainException khác    → 422 (vi phạm business rule)
 */
@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter<DomainException> {
  catch(exception: DomainException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    const status =
      exception instanceof NotFoundDomainException
        ? HttpStatus.NOT_FOUND
        : HttpStatus.UNPROCESSABLE_ENTITY;

    response.status(status).json({
      statusCode: status,
      code: exception.code,
      message: exception.message,
    });
  }
}
