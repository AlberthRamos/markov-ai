import { Module } from '@nestjs/common';
import { RedisService } from './redis.service';

@Module({
  providers: [{
    provide: RedisService,
    useFactory: () => {
      const service = new RedisService();
      // Não inicializa automaticamente, deixa para quando for usar
      return service;
    },
  }],
  exports: [RedisService],
})
export class RedisModule {}