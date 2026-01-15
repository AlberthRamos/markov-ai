import { Module } from '@nestjs/common';
import { RabbitmqService } from './rabbitmq.service';

@Module({
  providers: [{
    provide: RabbitmqService,
    useFactory: () => {
      const service = new RabbitmqService();
      // Não inicializa automaticamente, deixa para quando for usar
      return service;
    },
  }],
  exports: [RabbitmqService],
})
export class RabbitmqModule {}