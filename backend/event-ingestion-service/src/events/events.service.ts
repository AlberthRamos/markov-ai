import { Injectable, Logger } from '@nestjs/common';
import { RabbitmqService } from '../rabbitmq/rabbitmq.service';
import { CreateEventDto } from './dto/create-event.dto';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly rabbitmqService: RabbitmqService) {}

  async processEvent(eventDto: CreateEventDto): Promise<{ success: boolean; eventId: string }> {
    try {
      const event = {
        ...eventDto,
        eventId: this.generateEventId(),
        timestamp: eventDto.timestamp || Date.now(),
      };

      await this.rabbitmqService.publishEvent(event);
      
      this.logger.log(`Evento processado: ${event.eventId}`);
      return {
        success: true,
        eventId: event.eventId,
      };
    } catch (error) {
      this.logger.error('Erro ao processar evento:', error);
      throw error;
    }
  }

  async processBatchEvents(eventsDto: CreateEventDto[]): Promise<{ success: boolean; processed: number }> {
    try {
      const events = eventsDto.map(eventDto => ({
        ...eventDto,
        eventId: this.generateEventId(),
        timestamp: eventDto.timestamp || Date.now(),
      }));

      await this.rabbitmqService.publishBatchEvents(events);
      
      this.logger.log(`Lote de ${events.length} eventos processado`);
      return {
        success: true,
        processed: events.length,
      };
    } catch (error) {
      this.logger.error('Erro ao processar lote de eventos:', error);
      throw error;
    }
  }

  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}