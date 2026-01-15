import { Module } from '@nestjs/common';
import { MarkovProcessorController } from './markov-processor.controller';
import { MarkovProcessorService } from './markov-processor.service';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [RedisModule],
  controllers: [MarkovProcessorController],
  providers: [MarkovProcessorService],
})
export class MarkovProcessorModule {}