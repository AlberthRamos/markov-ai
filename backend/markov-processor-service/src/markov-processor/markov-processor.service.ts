import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

interface MarkovState {
  transitions: Record<string, number>;
  totalTransitions: number;
  lastUpdated: number;
}

interface MarkovEvent {
  userId: string;
  productId: string;
  action: string;
  timestamp: number;
}

@Injectable()
export class MarkovProcessorService {
  private readonly logger = new Logger(MarkovProcessorService.name);
  private readonly STATE_TTL = 24 * 60 * 60; // 24 horas

  constructor(private readonly redisService: RedisService) {}

  async processEvent(event: MarkovEvent): Promise<void> {
    try {
      const userKey = `user:${event.userId}:states`;
      const currentState = this.getStateKey(event);
      
      // Obter estado anterior do usuário
      const previousState = await this.redisService.get(`user:${event.userId}:current_state`);
      
      if (previousState) {
        // Atualizar transição do estado anterior para o atual
        await this.updateTransition(previousState, currentState, userKey);
      }
      
      // Atualizar estado atual
      await this.redisService.set(
        `user:${event.userId}:current_state`,
        currentState,
        this.STATE_TTL
      );
      
      // Incrementar contador do estado atual
      await this.redisService.hincrby(userKey, currentState, 1);
      
      this.logger.debug(`Estado Markov atualizado para usuário ${event.userId}: ${currentState}`);
    } catch (error) {
      this.logger.error('Erro ao processar evento Markov:', error);
      throw error;
    }
  }

  async getUserStates(userId: string): Promise<Record<string, MarkovState>> {
    try {
      const userKey = `user:${userId}:states`;
      const statesData = await this.redisService.hgetall(userKey);
      
      const states: Record<string, MarkovState> = {};
      
      for (const [state, countStr] of Object.entries(statesData)) {
        const transitions = await this.getTransitions(state, userId);
        states[state] = {
          transitions,
          totalTransitions: parseInt(countStr) || 0,
          lastUpdated: Date.now(),
        };
      }
      
      return states;
    } catch (error) {
      this.logger.error('Erro ao obter estados do usuário:', error);
      throw error;
    }
  }

  private getStateKey(event: MarkovEvent): string {
    return `${event.action}:${event.productId}`;
  }

  private async updateTransition(
    fromState: string,
    toState: string,
    userKey: string
  ): Promise<void> {
    const transitionKey = `${userKey}:transitions:${fromState}`;
    await this.redisService.hincrby(transitionKey, toState, 1);
    
    // Definir TTL para limpeza automática
    await this.redisService.set(transitionKey, JSON.stringify(await this.redisService.hgetall(transitionKey)), this.STATE_TTL);
  }

  private async getTransitions(state: string, userId: string): Promise<Record<string, number>> {
    const transitionKey = `user:${userId}:states:transitions:${state}`;
    const transitionsData = await this.redisService.hgetall(transitionKey);
    
    const transitions: Record<string, number> = {};
    for (const [toState, countStr] of Object.entries(transitionsData)) {
      transitions[toState] = parseInt(countStr) || 0;
    }
    
    return transitions;
  }

  async getNextProbableStates(userId: string, currentState: string): Promise<Array<{state: string; probability: number}>> {
    try {
      const states = await this.getUserStates(userId);
      const currentStateData = states[currentState];
      
      if (!currentStateData) {
        return [];
      }
      
      const probableStates: Array<{state: string; probability: number}> = [];
      const totalTransitions = currentStateData.totalTransitions;
      
      for (const [state, count] of Object.entries(currentStateData.transitions)) {
        if (count > 0) {
          probableStates.push({
            state,
            probability: count / totalTransitions,
          });
        }
      }
      
      // Ordenar por probabilidade decrescente
      return probableStates.sort((a, b) => b.probability - a.probability);
    } catch (error) {
      this.logger.error('Erro ao calcular próximos estados prováveis:', error);
      throw error;
    }
  }

  async getUserTransitions(userId: string): Promise<any> {
    try {
      const states = await this.getUserStates(userId);
      const transitions: any = {};
      
      for (const [state, stateData] of Object.entries(states)) {
        transitions[state] = {
          totalTransitions: stateData.totalTransitions,
          transitions: stateData.transitions,
          lastUpdated: stateData.lastUpdated
        };
      }
      
      return transitions;
    } catch (error) {
      this.logger.error('Erro ao obter transições do usuário:', error);
      throw error;
    }
  }

  async getTransitionProbabilities(userId: string): Promise<any> {
    try {
      const states = await this.getUserStates(userId);
      const probabilities: any = {};
      
      for (const [state, stateData] of Object.entries(states)) {
        const stateProbabilities: any = {};
        const totalTransitions = stateData.totalTransitions;
        
        for (const [toState, count] of Object.entries(stateData.transitions)) {
          if (count > 0) {
            stateProbabilities[toState] = count / totalTransitions;
          }
        }
        
        probabilities[state] = {
          totalTransitions,
          probabilities: stateProbabilities
        };
      }
      
      return probabilities;
    } catch (error) {
      this.logger.error('Erro ao obter probabilidades de transição:', error);
      throw error;
    }
  }
}