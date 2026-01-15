import { Injectable, Logger } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitmqService {
  private readonly logger = new Logger(RabbitmqService.name);
  private connection: any = null;
  private channel: any = null;
  private mockMode = false;

  async onModuleInit() {
    // Não tenta conectar automaticamente, deixa para quando for usar
    this.logger.log('RabbitMQ service inicializado em modo espera');
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    if (this.mockMode) {
      return;
    }

    try {
      const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
      this.connection = await amqp.connect(rabbitmqUrl);
      this.channel = await this.connection.createChannel();

      await this.channel.assertExchange('events', 'topic', { durable: true });
      await this.channel.assertQueue('raw-events', { durable: true });
      await this.channel.bindQueue('raw-events', 'events', 'product.*');

      this.logger.log('Conectado ao RabbitMQ com sucesso');
    } catch (error) {
      this.logger.warn('RabbitMQ não disponível, inicializando em modo mock');
      this.mockMode = true;
      this.connection = null;
      this.channel = null;
    }
  }

  private async disconnect(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
        this.channel = null;
      }
      if (this.connection) {
        await this.connection.close();
        this.connection = null;
      }
      this.logger.log('Desconectado do RabbitMQ');
    } catch (error) {
      this.logger.error('Erro ao desconectar do RabbitMQ:', error);
    }
  }

  async publishEvent(event: any): Promise<void> {
    if (this.mockMode) {
      this.logger.log(`[MOCK] Evento simulado: ${event.eventId} - ${event.action}`);
      return;
    }

    if (!this.channel) {
      await this.connect();
    }

    if (!this.channel) {
      this.logger.warn('RabbitMQ não conectado, simulando publicação em modo mock');
      this.mockMode = true;
      this.logger.log(`[MOCK] Evento simulado: ${event.eventId} - ${event.action}`);
      return;
    }

    try {
      const routingKey = `product.${event.action}`;
      const buffer = Buffer.from(JSON.stringify(event));

      this.channel.publish('events', routingKey, buffer, {
        persistent: true,
        messageId: event.eventId,
        timestamp: event.timestamp
      });

      this.logger.debug(`Evento publicado: ${event.eventId}`);
    } catch (error) {
      this.logger.error('Erro ao publicar evento:', error);
      this.mockMode = true;
      this.logger.log(`[MOCK] Evento simulado: ${event.eventId} - ${event.action}`);
    }
  }

  async publishBatchEvents(events: any[]): Promise<void> {
    if (this.mockMode) {
      this.logger.log(`[MOCK] Lote de ${events.length} eventos simulados`);
      return;
    }

    if (!this.channel) {
      await this.connect();
    }

    if (!this.channel) {
      this.logger.warn('RabbitMQ não conectado, simulando publicação em lote em modo mock');
      this.mockMode = true;
      this.logger.log(`[MOCK] Lote de ${events.length} eventos simulados`);
      return;
    }

    try {
      for (const event of events) {
        const routingKey = `product.${event.action}`;
        const buffer = Buffer.from(JSON.stringify(event));

        this.channel.publish('events', routingKey, buffer, {
          persistent: true,
          messageId: event.eventId,
          timestamp: event.timestamp
        });
      }

      this.logger.debug(`Lote de ${events.length} eventos publicado`);
    } catch (error) {
      this.logger.error('Erro ao publicar lote de eventos:', error);
      this.mockMode = true;
      this.logger.log(`[MOCK] Lote de ${events.length} eventos simulados`);
    }
  }
}