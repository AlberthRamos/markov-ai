import { Injectable, Logger } from '@nestjs/common';
import { GoogleAuth } from 'google-auth-library';
import { ProcessRequestDto, ChatRequestDto, AnalyzeRequestDto } from './dto';
import { LearningService } from './learning.service';

@Injectable()
export class GoogleAgentService {
  private readonly logger = new Logger(GoogleAgentService.name);
  private readonly projectId: string;
  private readonly location: string;
  private readonly auth: GoogleAuth;

  constructor(private readonly learningService: LearningService) {
    this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || 'markov-agent-project';
    this.location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
    
    this.auth = new GoogleAuth({
      scopes: [
        'https://www.googleapis.com/auth/cloud-platform',
        'https://www.googleapis.com/auth/dialogflow',
      ],
    });
  }

  async processEvent(data: ProcessRequestDto): Promise<any> {
    try {
      this.logger.log(`Processing event: ${data.eventType} for user: ${data.userId}`);
      
      // Aprender com o evento usando o LearningService
      await this.learningService.learnFromEvent(data.userId, data);
      
      // Análise simples e direta baseada no tipo de evento
      const analysis = await this.analyzeEventContext(data);
      
      // Gerar recomendação baseada na análise e aprendizado
      const recommendation = await this.generateRecommendation(analysis, data);
      
      // Obter insights de aprendizagem
      const learningInsights = await this.learningService.getLearningInsights(data.userId);
      
      return {
        analysis,
        recommendation,
        confidence: this.calculateConfidence(analysis),
        learning: learningInsights,
      };
    } catch (error: any) {
      this.logger.error(`Error processing event: ${error.message}`);
      throw error;
    }
  }

  async chat(data: ChatRequestDto): Promise<any> {
    try {
      this.logger.log(`Chat request from user: ${data.userId}`);
      
      // Processamento simples de chat com contexto
      const response = await this.processChatMessage(data);
      
      return {
        response,
        context: data.context || {},
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.error(`Error in chat: ${error.message}`);
      throw error;
    }
  }

  async analyzeData(data: AnalyzeRequestDto): Promise<any> {
    try {
      this.logger.log(`Analyzing data with type: ${data.analysisType}`);
      
      let result;
      switch (data.analysisType) {
        case 'sentiment':
          result = await this.analyzeSentiment(data.data);
          break;
        case 'classification':
          result = await this.classifyData(data.data);
          break;
        case 'extraction':
          result = await this.extractEntities(data.data);
          break;
        case 'recommendation':
          result = await this.generateRecommendation(data.data, data.context);
          break;
        default:
          throw new Error(`Unknown analysis type: ${data.analysisType}`);
      }
      
      return {
        type: data.analysisType,
        result,
        confidence: this.calculateConfidence(result),
      };
    } catch (error: any) {
      this.logger.error(`Error analyzing data: ${error.message}`);
      throw error;
    }
  }

  async getAvailableModels(): Promise<string[]> {
    return [
      'text-bison@001',
      'chat-bison@001',
      'gemini-pro',
      'gemini-pro-vision',
    ];
  }

  private async analyzeEventContext(data: ProcessRequestDto): Promise<any> {
    // Análise contextual simples baseada em padrões
    const { eventType, action, context } = data;
    
    const patterns: Record<string, { intent: string; priority: string }> = {
      'view': { intent: 'exploration', priority: 'low' },
      'add_to_cart': { intent: 'purchase_intent', priority: 'high' },
      'purchase': { intent: 'conversion', priority: 'critical' },
      'search': { intent: 'discovery', priority: 'medium' },
    };
    
    return {
      eventType,
      action,
      pattern: patterns[action] || { intent: 'unknown', priority: 'low' },
      context: this.sanitizeContext(context),
    };
  }

  private async generateRecommendation(analysis: any, context: any): Promise<any> {
    try {
      // Tentar gerar recomendação baseada em aprendizagem
      const learnedRecommendation = await this.learningService.generateRecommendation(
        context.userId,
        { 
          eventType: context.eventType,
          action: context.action,
          context: context.context,
          timestamp: Date.now()
        }
      );
      
      if (learnedRecommendation && learnedRecommendation.type === 'personalized') {
        this.logger.log(`Using personalized recommendation for user: ${context.userId}`);
        return learnedRecommendation.recommendation;
      }
    } catch (error: any) {
      this.logger.warn(`Failed to generate learned recommendation: ${error.message}`);
    }
    
    // Fallback para recomendação baseada em regras simples
    return this.generateRuleBasedRecommendation(analysis);
  }

  private async processChatMessage(data: ChatRequestDto): Promise<any> {
    // Simulação de processamento de chat
    const { message, context } = data;
    
    // Análise simples da mensagem
    const intent = this.detectIntent(message);
    
    return {
      message,
      intent,
      response: this.generateChatResponse(intent, message, context || {}),
      confidence: 0.8,
    };
  }

  private async analyzeSentiment(data: Record<string, any>): Promise<any> {
    // Análise de sentimento simulada
    const text = data.text || '';
    const positiveWords = ['good', 'great', 'excellent', 'love', 'amazing', 'perfect'];
    const negativeWords = ['bad', 'terrible', 'hate', 'awful', 'horrible', 'worst'];
    
    let score = 0;
    const words = text.toLowerCase().split(' ');
    
    words.forEach((word: string) => {
      if (positiveWords.includes(word)) score += 1;
      if (negativeWords.includes(word)) score -= 1;
    });
    
    return {
      sentiment: score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral',
      score: score / Math.max(words.length, 1),
    };
  }

  private async classifyData(data: Record<string, any>): Promise<any> {
    // Classificação simulada
    const categories = ['product', 'service', 'support', 'general'];
    const text = data.text || '';
    
    // Classificação simples baseada em palavras-chave
    if (text.includes('product') || text.includes('item')) return { category: 'product', confidence: 0.7 };
    if (text.includes('service') || text.includes('help')) return { category: 'service', confidence: 0.7 };
    if (text.includes('support') || text.includes('issue')) return { category: 'support', confidence: 0.7 };
    
    return { category: 'general', confidence: 0.5 };
  }

  private async extractEntities(data: Record<string, any>): Promise<any> {
    // Extração de entidades simulada
    const text = data.text || '';
    
    // Extração simples de "entidades" (palavras-chave)
    const entities = text.split(' ').filter((word: string) => word.length > 4);
    
    return {
      entities: entities.map((entity: string) => ({
        text: entity,
        type: 'keyword',
        confidence: 0.6,
      })),
    };
  }

  private detectIntent(message: string): string {
    const intents: Record<string, string[]> = {
      'greeting': ['hello', 'hi', 'hey'],
      'question': ['what', 'how', 'why', 'when', 'where'],
      'request': ['want', 'need', 'looking', 'searching'],
      'complaint': ['bad', 'terrible', 'wrong', 'problem'],
    };
    
    const lowerMessage = message.toLowerCase();
    
    for (const [intent, keywords] of Object.entries(intents)) {
      if (keywords.some(keyword => lowerMessage.includes(keyword))) {
        return intent;
      }
    }
    
    return 'general';
  }

  private generateChatResponse(intent: string, message: string, context: Record<string, any>): string {
    const responses: Record<string, string> = {
      'greeting': 'Hello! How can I help you today?',
      'question': 'I understand you have a question. Let me help you with that.',
      'request': 'I see you\'re looking for something. What specifically are you interested in?',
      'complaint': 'I\'m sorry to hear that. Let me help resolve your issue.',
      'general': 'I understand. Could you provide more details?',
    };
    
    return responses[intent] || responses.general;
  }

  private generateRuleBasedRecommendation(analysis: any): any {
    const { pattern } = analysis;
    
    const recommendations: Record<string, any> = {
      'exploration': {
        action: 'continue_browsing',
        suggestion: 'Explore more products in this category',
        urgency: 'low',
      },
      'purchase_intent': {
        action: 'complete_purchase',
        suggestion: 'Complete your purchase now',
        urgency: 'high',
      },
      'conversion': {
        action: 'upsell',
        suggestion: 'Consider these related products',
        urgency: 'medium',
      },
      'discovery': {
        action: 'refine_search',
        suggestion: 'Try these search terms',
        urgency: 'medium',
      },
    };
    
    return recommendations[pattern.intent] || {
      action: 'explore',
      suggestion: 'Continue exploring our products',
      urgency: 'low',
    };
  }

  private sanitizeContext(context: Record<string, any>): Record<string, any> {
    const sanitized: Record<string, any> = {};
    
    Object.keys(context).forEach(key => {
      const value = context[key];
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        sanitized[key] = value;
      }
    });
    
    return sanitized;
  }

  private calculateConfidence(analysis: any): number {
    // Cálculo simples de confiança baseado na análise
    if (analysis.pattern && analysis.pattern.intent !== 'unknown') {
      return 0.8;
    }
    return 0.5;
  }
}