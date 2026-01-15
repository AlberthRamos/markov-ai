/**
 * 🎮 CONTROLADOR PRINCIPAL - GOOGLE AGENT KIT
 * 
 * Este controlador gerencia todas as requisições HTTP para o serviço de IA.
 * Responsável por:
 * - Processar eventos de usuários
 * - Gerenciar chat com IA
 * - Analisar dados e gerar insights
 * - Consultar banco de dados SQLite
 * - Fornecer estatísticas da loja
 * 
 * Base path: /api/agent
 */

import { Controller, Get, Post, Body, Query, HttpException, HttpStatus } from '@nestjs/common';
import { GoogleAgentService } from './google-agent.service';
import { VirtualStoreQueryService } from './services/virtual-store-query.service';
import { ProcessRequestDto, ChatRequestDto, AnalyzeRequestDto } from './dto';

@Controller('api/agent')
export class GoogleAgentController {
  constructor(
    private readonly googleAgentService: GoogleAgentService,
    private readonly virtualStoreQueryService: VirtualStoreQueryService
  ) {}

  /**
   * 📡 PROCESSAR EVENTO DE USUÁRIO
   * 
   * Recebe eventos de interação do usuário (cliques, visualizações, compras)
   * e processa através da IA para aprendizado e recomendações.
   * 
   * POST /api/agent/process
   */
  @Post('process')
  async processEvent(@Body() data: ProcessRequestDto) {
    try {
      const result = await this.googleAgentService.processEvent(data);
      return {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao processar evento: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 💬 CHAT CONVERSACIONAL COM IA
   * 
   * Permite conversas naturais com a IA do Google Agent Kit.
   * Útil para suporte ao cliente e recomendações personalizadas.
   * 
   * POST /api/agent/chat
   */
  @Post('chat')
  async chat(@Body() data: ChatRequestDto) {
    try {
      const result = await this.googleAgentService.chat(data);
      return {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro no chat: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 📊 ANALISAR DADOS E GERAR INSIGHTS
   * 
   * Analisa dados da loja e gera insights de negócio através da IA.
   * Útil para relatórios e tomada de decisão.
   * 
   * POST /api/agent/analyze
   */
  @Post('analyze')
  async analyze(@Body() data: AnalyzeRequestDto) {
    try {
      const result = await this.googleAgentService.analyzeData(data);
      return {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro na análise: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * ❤️ HEALTH CHECK - VERIFICAR SAÚDE DO SERVIÇO
   * 
   * Endpoint simples para verificar se o serviço está funcionando.
   * Útil para monitoramento e load balancers.
   * 
   * GET /api/agent/health
   */
  @Get('health')
  async health() {
    return {
      status: 'healthy',
      service: 'google-agent-kit',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * 🧠 OBTER MODELOS DE IA DISPONÍVEIS
   * 
   * Lista todos os modelos de IA disponíveis no Google Agent Kit.
   * Útil para debugging e configuração.
   * 
   * GET /api/agent/models
   */
  @Get('models')
  async getAvailableModels() {
    try {
      const models = await this.googleAgentService.getAvailableModels();
      return {
        success: true,
        data: models,
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar modelos: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ======== ENDPOINTS DO BANCO DE DADOS SQLITE ========
  // Estes endpoints consultam diretamente o banco de dados SQLite
  // com informações de produtos, usuários e estatísticas da loja

  /**
   * 📦 OBTER INFORMAÇÕES DE UM PRODUTO ESPECÍFICO
   * 
   * Busca detalhes completos de um produto pelo ID.
   * 
   * GET /api/agent/products/:id
   */
  @Get('products/:id')
  async getProductInfo(@Query('id') productId: string) {
    try {
      const result = await this.virtualStoreQueryService.getProductInfo(productId);
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar informações do produto: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 👤 OBTER PERFIL DE USUÁRIO
   * 
   * Busca informações do perfil de um usuário específico.
   * 
   * GET /api/agent/users/:id/profile
   */
  @Get('users/:id/profile')
  async getUserProfile(@Query('id') userId: string) {
    try {
      const result = await this.virtualStoreQueryService.getUserProfile(userId);
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar perfil do usuário: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 🔍 PESQUISAR PRODUTOS
   * 
   * Busca produtos por termo de pesquisa.
   * 
   * GET /api/agent/products/search?q=termo
   */
  @Get('products/search')
  async searchProducts(@Query('q') query: string) {
    try {
      const result = await this.virtualStoreQueryService.searchProducts(query);
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar produtos: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 🏷️ OBTER PRODUTOS POR CATEGORIA
   * 
   * Lista todos os produtos de uma categoria específica.
   * 
   * GET /api/agent/products/category/:category
   */
  @Get('products/category/:category')
  async getProductsByCategory(@Query('category') category: string) {
    try {
      const result = await this.virtualStoreQueryService.getProductsByCategory(category);
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar produtos por categoria: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 🔥 OBTER PRODUTOS EM ALTA
   * 
   * Lista os produtos mais populares e visualizados.
   * 
   * GET /api/agent/products/trending?limit=10
   */
  @Get('products/trending')
  async getTrendingProducts(@Query('limit') limit?: number) {
    try {
      const result = await this.virtualStoreQueryService.getTrendingProducts(limit || 5);
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar produtos em alta: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 📂 OBTER TODAS AS CATEGORIAS
   * 
   * Lista todas as categorias disponíveis na loja.
   * 
   * GET /api/agent/categories
   */
  @Get('categories')
  async getCategories() {
    try {
      const result = await this.virtualStoreQueryService.getCategories();
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar categorias: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 📊 OBTER ESTATÍSTICAS GERAIS DA LOJA
   * 
   * Retorna estatísticas consolidadas: total de produtos,
   * usuários e distribuição por categoria.
   * 
   * GET /api/agent/stats
   */
  @Get('stats')
  async getStoreStats() {
    try {
      // Buscar múltiplas estatísticas em paralelo para performance
      const [totalProducts, totalUsers, categoryStats] = await Promise.all([
        this.virtualStoreQueryService.getTotalProducts(),
        this.virtualStoreQueryService.getTotalUsers(),
        this.virtualStoreQueryService.getCategoryStats()
      ]);

      return {
        success: true,
        data: {
          totalProducts,
          totalUsers,
          categoryStats
        },
      };
    } catch (error: any) {
      throw new HttpException(
        `Erro ao buscar estatísticas: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}