import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MarkovProcessorModule } from './markov-processor/markov-processor.module';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    RedisModule,
    MarkovProcessorModule,
  ],
})
export class AppModule {}