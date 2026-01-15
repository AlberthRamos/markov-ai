import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('RecommendationService');
  const app = await NestFactory.create(AppModule);
  
  const port = process.env.PORT || 3002;
  await app.listen(port);
  
  logger.log(`Recommendation Service rodando na porta ${port}`);
}

bootstrap();