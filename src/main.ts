import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { WsAdapter } from '@nestjs/platform-ws';
import {
   DocumentBuilder,
   SwaggerModule,
} from '@nestjs/swagger';

import { AppModule } from './app.module';
import { validationExceptionFactory } from './common/exceptions/validation-exception.factory';

async function bootstrap() {
   const app = await NestFactory.create(AppModule);

   app.setGlobalPrefix('api');

   app.useGlobalPipes(
      new ValidationPipe({
         whitelist: true,
         forbidNonWhitelisted: true,
         transform: true,
         exceptionFactory: validationExceptionFactory
      }),
   );

   app.useWebSocketAdapter(new WsAdapter(app));

   const config = new DocumentBuilder()
      .setTitle('Pocket Wallet API')
      .setDescription('Digital Wallet Backend')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

   const document = SwaggerModule.createDocument(
      app,
      config,
   );

   SwaggerModule.setup('docs', app, document);

   await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
