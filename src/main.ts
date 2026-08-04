import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DomainExceptionFilter } from './shared/presentation/domain-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validate request DTO (class-validator) ngay tại biên HTTP
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // loại bỏ field lạ không khai báo trong DTO
      transform: true, // tự chuyển payload thành instance của DTO class
    }),
  );

  // Map DomainException → HTTP status (404/422) cho toàn app
  app.useGlobalFilters(new DomainExceptionFilter());

  // Swagger (OpenAPI) — tài liệu API tự sinh từ decorator ở tầng presentation.
  // Truy cập tại http://localhost:3000/docs
  const config = new DocumentBuilder()
    .setTitle('DDD Practice — Order API')
    .setDescription(
      'API minh họa Domain-Driven Design với NestJS. ' +
        'Bounded Context: Order. Xem README.md để hiểu kiến trúc.',
    )
    .setVersion('1.0')
    .addTag('orders', 'Quản lý đơn hàng (Order aggregate)')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // Đọc PORT từ .env qua ConfigService (mặc định 3000 nếu không khai báo)
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  await app.listen(port);
  Logger.log(
    `🚀 App: http://localhost:${port} — Swagger: http://localhost:${port}/docs`,
  );
}
void bootstrap();
