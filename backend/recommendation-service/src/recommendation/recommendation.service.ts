import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

export interface RecommendationItem {
  productId: string;
  score: number;
  reason: string;
}

export interface StateProbability {
  state: string;
  probability: number;
  count: number;
}

@Injectable()
export class RecommendationService {
  private readonly logger = new Logger(RecommendationService.name);

  constructor(private readonly redisService: RedisService) {}

  async getRecommendations(userId: string, limit: number = 10): Promise<RecommendationItem[]> {
    try {
      this.logger.log(`Gerando recomendações para usuário: ${userId}`);
      
      // Obter estado atual do usuário
      const currentStateKey = `user:${userId}:current_state`;
      const currentState = await this.redisService.get(currentStateKey);
      
      if (!currentState) {
        this.logger.warn(`Nenhum estado atual encontrado para usuário: ${userId}`);
        return [];
      }
      
      // Obter próximos estados prováveis
      const probableStates = await this.getNextProbableStates(userId, currentState);
      
      if (probableStates.length === 0) {
        this.logger.warn(`Nenhum estado provável encontrado para: ${currentState}`);
        return [];
      }
      
      // Converter estados em recomendações
      const recommendations: RecommendationItem[] = [];
      
      for (const stateInfo of probableStates.slice(0, limit)) {
        const state = stateInfo.state;
        const score = stateInfo.probability * 100; // Converter para porcentagem
        
        // Extrair product_id do estado (formato: action:product_id)
        const parts = state.split(':');
        if (parts.length >= 2) {
          const productId = parts[1];
          const action = parts[0];
          
          recommendations.push({
            productId,
            score: Math.round(score * 100) / 100, // Arredondar para 2 casas decimais
            reason: `Baseado em ${action} com probabilidade ${score.toFixed(2)}%`
          });
        }
      }
      
      this.logger.log(`Recomendações geradas: ${recommendations.length} itens`);
      return recommendations;
      
    } catch (error) {
      this.logger.error(`Erro ao gerar recomendações: ${error.message}`);
      throw error;
    }
  }

  async getUserStates(userId: string): Promise<Record<string, number>> {
    try {
      const userKey = `user:${userId}:states`;
      const states = await this.redisService.hgetall(userKey);
      
      // Converter valores para números
      const result: Record<string, number> = {};
      for (const [key, value] of Object.entries(states)) {
        result[key] = parseInt(value) || 0;
      }
      
      return result;
      
    } catch (error) {
      this.logger.error(`Erro ao obter estados do usuário: ${error.message}`);
      throw error;
    }
  }

  async getNextProbableStates(userId: string, currentState: string): Promise<StateProbability[]> {
    try {
      const transitionKey = `user:${userId}:states:transitions:${currentState}`;
      const transitions = await this.redisService.hgetall(transitionKey);
      
      if (!transitions || Object.keys(transitions).length === 0) {
        this.logger.warn(`Nenhuma transição encontrada para estado: ${currentState}`);
        return [];
      }
      
      // Calcular probabilidades
      const total = Object.values(transitions).reduce((sum, count) => {
        return sum + (parseInt(count) || 0);
      }, 0);
      
      if (total === 0) {
        return [];
      }
      
      const probableStates: StateProbability[] = [];
      
      for (const [state, count] of Object.entries(transitions)) {
        const countNum = parseInt(count) || 0;
        const probability = countNum / total;
        
        probableStates.push({
          state,
          probability,
          count: countNum
        });
      }
      
      // Ordenar por probabilidade (decrescente)
      probableStates.sort((a, b) => b.probability - a.probability);
      
      this.logger.log(`Estados prováveis encontrados: ${probableStates.length}`);
      return probableStates;
      
    } catch (error) {
      this.logger.error(`Erro ao obter próximos estados prováveis: ${error.message}`);
      throw error;
    }
  }

  async getUserInsights(userId: string): Promise<any> {
    try {
      // Obter estados do usuário
      const states = await this.getUserStates(userId);
      
      // Obter estado atual
      const currentStateKey = `user:${userId}:current_state`;
      const currentState = await this.redisService.get(currentStateKey);
      
      // Obter próximos estados prováveis
      let probableStates = [];
      if (currentState) {
        probableStates = await this.getNextProbableStates(userId, currentState);
      }
      
      // Calcular estatísticas
      const totalInteractions = Object.values(states).reduce((sum, count) => sum + count, 0);
      const mostFrequentState = Object.entries(states)
        .sort(([,a], [,b]) => b - a)[0];
      
      return {
        userId,
        totalInteractions,
        currentState: currentState || null,
        mostFrequentState: mostFrequentState ? {
          state: mostFrequentState[0],
          count: mostFrequentState[1]
        } : null,
        stateCount: Object.keys(states).length,
        probableNextStates: probableStates.slice(0, 5), // Top 5
        topStates: Object.entries(states)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 5)
          .map(([state, count]) => ({ state, count }))
      };
      
    } catch (error) {
      this.logger.error(`Erro ao obter insights do usuário: ${error.message}`);
      throw error;
    }
  }
}