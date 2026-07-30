import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SharedModule } from './shared/shared.module';
import { HttpLoggerMiddleware } from './shared/presentation/http-logger.middleware';
import { OrderModule } from './modules/order/order.module';

/**
 * Root module — mỗi Bounded Context là một module trong ./modules.
 * Thêm context mới (inventory, payment...) → thêm 1 dòng import ở đây.
 *
 * ConfigModule load file .env — config là chi tiết HẠ TẦNG, chỉ được đọc
 * ở biên ứng dụng (main.ts, infrastructure), tuyệt đối không đọc
 * process.env trong domain layer.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // load .env, inject được mọi nơi
    SharedModule,
    OrderModule,
  ],
})
export class AppModule implements NestModule {
  /** Gắn access log cho MỌI route ('*') — log method, path, status, thời gian */
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(HttpLoggerMiddleware).forRoutes('*');
  }
}
