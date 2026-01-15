import { Controller, Get, Post, Body, Param, Query, Logger } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';

@Controller('recommendations')
export class RecommendationController {
  private readonly logger = new Logger(RecommendationController.name);

  constructor(private readonly recommendationService: RecommendationService) {}

  @Get(':userId')
  async getRecommendations(
    @Param('userId') userId: string,
    @Query('limit') limit: string = '10',
  ) {
    try {
      this.logger.log(`Buscando recomendações para usuário: ${userId}`);
      
      const recommendations = await this.recommendationService.getRecommendations(
        userId,
        parseInt(limit) || 10
      );
      
      return {
        success: true,
        data: {
          userId,
          recommendations,
          count: recommendations.length
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error(`Erro ao buscar recomendações: ${error.message}`);
      
      return {
        success: false,
        error: {
          message: 'Erro ao buscar recomendações',
          details: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  @Get('user/:userId/states')
  async getUserStates(@Param('userId') userId: string) {
    try {
      this.logger.log(`Buscando estados do usuário: ${userId}`);
      
      const states = await this.recommendationService.getUserStates(userId);
      
      return {
        success: true,
        data: {
          userId,
          states,
          count: Object.keys(states).length
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error(`Erro ao buscar estados: ${error.message}`);
      
      return {
        success: false,
        error: {
          message: 'Erro ao buscar estados do usuário',
          details: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  @Get('user/:userId/states/:state/next')
  async getNextProbableStates(
    @Param('userId') userId: string,
    @Param('state') state: string,
  ) {
    try {
      this.logger.log(`Buscando próximos estados prováveis para: ${userId} - ${state}`);
      
      const probableStates = await this.recommendationService.getNextProbableStates(
        userId,
        state
      );
      
      return {
        success: true,
        data: {
          userId,
          currentState: state,
          probableStates,
          count: probableStates.length
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error(`Erro ao buscar próximos estados: ${error.message}`);
      
      return {
        success: false,
        error: {
          message: 'Erro ao buscar próximos estados prováveis',
          details: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  @Get('health')
  async health() {
    return {
      status: 'healthy',
      service: 'recommendation-service',
      timestamp: new Date().toISOString()
    };
  }
}