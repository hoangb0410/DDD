import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

/**
 * Log mọi HTTP request: method, path, status code, thời gian xử lý.
 *
 * NestJS KHÔNG tự log request — mặc định chỉ log lúc bootstrap
 * (map route, init module). Muốn có access log phải tự thêm middleware
 * như thế này (hoặc dùng thư viện như morgan/pino-http).
 *
 * Nằm ở shared/presentation vì nó là chi tiết của tầng HTTP,
 * dùng chung cho mọi Bounded Context — domain không biết nó tồn tại.
 */
@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const start = Date.now();
    const { method, originalUrl } = req;

    // Log khi response ĐÃ gửi xong — lúc đó mới biết status code và thời gian
    res.on('finish', () => {
      const { statusCode } = res;
      const duration = Date.now() - start;
      const message = `${method} ${originalUrl} → ${statusCode} (${duration}ms)`;

      if (statusCode >= 500) this.logger.error(message);
      else if (statusCode >= 400) this.logger.warn(message);
      else this.logger.log(message);
    });

    next();
  }
}
