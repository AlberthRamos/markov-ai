import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProcessRequestDto, ChatRequestDto, AnalyzeRequestDto } from './dto';
import { LearningService } from './learning.service';
import { VirtualStoreQueryService } from './services/virtual-store-query.service';

@Injectable()
export class GoogleAgentADKService {
  private readonly logger = new Logger(GoogleAgentADKService.name);
  private genAI: GoogleGenerativeAI | null = null;

  constructor(
    private readonly learningService: LearningService,
    private readonly virtualStoreQueryService: VirtualStoreQueryService
  ) {
    const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-api-key-here') {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.logger.log('Google API key configured successfully.');
    } else {
      this.logger.warn('Google API key not found or invalid. Using mock responses.');
      this.genAI = null;
    }
  }

  async processEvent(data: ProcessRequestDto): Promise<any> {
    try {
      this.logger.log(`Processing event with ADK: ${data.eventType} for user: ${data.userId}`);
      
      // Aprender com o evento
      await this.learningService.learnFromEvent(data.userId, data);
      
      // Obter histórico do usuário
      const userHistory = await this.learningService.getLearningInsights(data.userId);
      
      // Obter dados da loja virtual
      const virtualStoreData = await this.getVirtualStoreData(data);
      
      const context = {
        event: data,
        userHistory,
        virtualStoreData,
        timestamp: new Date().toISOString(),
      };

      let analysisResult: string;
      let recommendationResult: string;

      if (this.genAI) {
        // Usar Gemini API real
        const model = this.genAI.getGenerativeModel({ model: 'gemini-1.0-pro' });
        
        // Análise do evento
        const analysisPrompt = `Você é um especialista em análise de comportamento de usuários em e-commerce.
Analise o evento fornecido e extraia:
1. Intenção do usuário
2. Contexto e preferências
3. Padrões de comportamento
4. Oportunidades de recomendação

Evento: ${JSON.stringify(context, null, 2)}

Retorne um JSON estruturado com a análise.`;
        
        const analysisResponse = await model.generateContent(analysisPrompt);
        analysisResult = analysisResponse.response.text();

        // Recomendações
        const recommendationPrompt = `Você é um especialista em recomendações personalizadas para e-commerce.
Baseado na análise do evento e histórico do usuário, gere recomendações relevantes.

Análise: ${analysisResult}
Usuário: ${data.userId}

Considere:
1. Contexto do evento atual
2. Padrões históricos do usuário
3. Tendências de mercado
4. Produtos complementares

Retorne um array de recomendações com título, descrição e relevância.`;
        
        const recommendationResponse = await model.generateContent(recommendationPrompt);
        recommendationResult = recommendationResponse.response.text();
      } else {
        // Mock responses para teste
        analysisResult = JSON.stringify({
          intention: 'Product research and comparison',
          context: {
            category_preference: 'electronics',
            price_sensitivity: 'medium',
            research_behavior: 'detailed'
          },
          behavior_patterns: ['price_comparison', 'feature_research'],
          recommendation_opportunities: ['similar_products', 'accessories', 'warranty']
        });
        
        recommendationResult = JSON.stringify([
          {
            title: 'Smartphone Case Pro',
            description: 'Premium protection for your device',
            relevance: 0.85
          },
          {
            title: 'Wireless Charger',
            description: 'Convenient charging solution',
            relevance: 0.75
          }
        ]);
      }

      return {
        success: true,
        data: {
          analysis: analysisResult,
          recommendations: recommendationResult,
          confidence: this.calculateConfidence(analysisResult, recommendationResult),
          learning: userHistory,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.error(`Error processing event with ADK: ${error.message}`);
      throw error;
    }
  }

  async chat(data: ChatRequestDto): Promise<any> {
    try {
      this.logger.log(`Processing chat with ADK for user: ${data.userId}`);
      
      let response: string;

      if (this.genAI) {
        const model = this.genAI.getGenerativeModel({ model: 'gemini-1.0-pro' });
        
        const chatPrompt = `Você é um assistente especializado em e-commerce.
Responda de forma amigável e útil, considerando o contexto do usuário.
Analise o sentimento da mensagem e adapte sua resposta.

Mensagem do usuário: ${data.message}
Contexto: ${JSON.stringify(data.context || {})}`;
        
        const chatResponse = await model.generateContent(chatPrompt);
        response = chatResponse.response.text();
      } else {
        response = "Olá! Sou seu assistente de e-commerce. Como posso ajudar você hoje?";
      }

      return {
        success: true,
        data: {
          response: response,
          metadata: { timestamp: new Date().toISOString() },
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.error(`Error processing chat with ADK: ${error.message}`);
      throw error;
    }
  }

  async analyzeData(data: AnalyzeRequestDto): Promise<any> {
    try {
      this.logger.log(`Analyzing data with ADK for user: ${data.userId || 'anonymous'}`);
      
      let result: string;

      if (this.genAI) {
        const model = this.genAI.getGenerativeModel({ model: 'gemini-1.0-pro' });
        
        const analysisPrompt = `Você é um especialista em análise de dados para e-commerce.
Analise os dados fornecidos e extraia insights relevantes.
Foque em: ${data.analysisType || 'geral'}

Dados: ${JSON.stringify(data.data, null, 2)}

Retorne uma análise detalhada com insights acionáveis.`;
        
        const analysisResponse = await model.generateContent(analysisPrompt);
        result = analysisResponse.response.text();
      } else {
        result = JSON.stringify({
          insights: [
            'Strong sales growth in electronics category',
            'Peak activity during weekend hours',
            'High conversion rate for products with reviews'
          ],
          recommendations: [
            'Focus marketing on electronics',
            'Optimize weekend campaigns',
            'Encourage product reviews'
          ]
        });
      }

      return {
        success: true,
        data: {
          analysis: result,
          patterns: this.extractPatterns(result),
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.error(`Error analyzing data with ADK: ${error.message}`);
      throw error;
    }
  }

  getAvailableModels(): string[] {
    return [
      'gemini-1.5-flash',
      'gemini-1.5-pro',
      'gemini-pro',
      'gemini-pro-vision',
    ];
  }

  private async getVirtualStoreData(data: ProcessRequestDto): Promise<any> {
    try {
      this.logger.log(`Getting virtual store data for event: ${data.eventType}, user: ${data.userId}`);
      
      let productInfo = null;
      let userPurchaseHistory = null;
      let recommendations = null;
      
      if (data.context?.productId) {
        productInfo = this.virtualStoreQueryService.getProductInfo(data.context.productId);
        recommendations = this.virtualStoreQueryService.getProductRecommendations(data.context.productId);
      }
      
      if (data.userId) {
        userPurchaseHistory = this.virtualStoreQueryService.getUserPurchaseHistory(data.userId);
      }
      
      const trendingProducts = this.virtualStoreQueryService.getTrendingProducts();
      const categories = this.virtualStoreQueryService.getCategories();
      
      return {
        product: productInfo,
        userHistory: userPurchaseHistory,
        recommendations: recommendations,
        trending: trendingProducts,
        categories: categories,
        metadata: {
          totalProducts: this.virtualStoreQueryService.getTotalProducts(),
          totalUsers: this.virtualStoreQueryService.getTotalUsers(),
          lastUpdated: new Date().toISOString()
        }
      };
    } catch (error: any) {
      this.logger.error(`Error getting virtual store data: ${error.message}`);
      return {
        error: 'Failed to retrieve virtual store data',
        fallback: true
      };
    }
  }

  private calculateConfidence(analysis: string, recommendations: string): number {
    // Simple confidence calculation based on content length and keywords
    const analysisLength = analysis.length;
    const recommendationsLength = recommendations.length;
    const hasKeywords = analysis.includes('intention') || analysis.includes('behavior');
    
    let confidence = 0.7; // Base confidence
    
    if (analysisLength > 100) confidence += 0.1;
    if (recommendationsLength > 50) confidence += 0.1;
    if (hasKeywords) confidence += 0.1;
    
    return Math.min(confidence, 1.0);
  }

  private extractPatterns(analysis: string): string[] {
    // Extract patterns from analysis text
    const patterns: string[] = [];
    
    if (analysis.includes('sales')) patterns.push('Sales patterns');
    if (analysis.includes('behavior')) patterns.push('User behavior');
    if (analysis.includes('trend')) patterns.push('Market trends');
    if (analysis.includes('conversion')) patterns.push('Conversion patterns');
    
    return patterns.length > 0 ? patterns : ['General patterns'];
  }
}