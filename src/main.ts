import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
      'https://airport-frontend-production-8a7c922f.up.railway.app',
    ],
  });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
