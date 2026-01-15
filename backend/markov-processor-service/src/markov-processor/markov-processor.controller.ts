import { Controller, Logger, Post, Body, Get, Param } from '@nestjs/common';
import { MarkovProcessorService } from './markov-processor.service';

@Controller('markov')
export class MarkovProcessorController {
  private readonly logger = new Logger(MarkovProcessorController.name);

  constructor(private readonly markovProcessorService: MarkovProcessorService) {}

  @Post('process')
  async processEvent(@Body() data: any) {
    try {
      this.logger.log(`Processando evento: ${data.action} para usuário: ${data.userId}`);
      
      const event = {
        userId: data.userId,
        productId: data.productId,
        action: data.action || 'view',
        timestamp: data.timestamp || Date.now()
      };

      await this.markovProcessorService.processEvent(event);
      
      this.logger.debug(`Evento processado com sucesso: ${data.userId} - ${data.productId}`);
      
      return { success: true, message: 'Evento processado com sucesso' };
    } catch (error) {
      this.logger.error('Erro ao processar evento:', error);
      throw error;
    }
  }

  @Get('transitions/:userId')
  async getTransitions(@Param('userId') userId: string) {
    try {
      this.logger.log(`Buscando transições para usuário: ${userId}`);
      
      const transitions = await this.markovProcessorService.getUserTransitions(userId);
      
      return { success: true, data: transitions };
    } catch (error) {
      this.logger.error('Erro ao buscar transições:', error);
      throw error;
    }
  }

  @Get('probabilities/:userId')
  async getProbabilities(@Param('userId') userId: string) {
    try {
      this.logger.log(`Buscando probabilidades para usuário: ${userId}`);
      
      const probabilities = await this.markovProcessorService.getTransitionProbabilities(userId);
      
      return { success: true, data: probabilities };
    } catch (error) {
      this.logger.error('Erro ao buscar probabilidades:', error);
      throw error;
    }
  }
}