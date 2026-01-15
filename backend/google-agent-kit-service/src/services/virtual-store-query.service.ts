import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from './database.service';

@Injectable()
export class VirtualStoreQueryService {
  private readonly logger = new Logger(VirtualStoreQueryService.name);

  constructor(private readonly databaseService: DatabaseService) {
    this.logger.log('VirtualStoreQueryService initialized with SQLite database');
  }

  /**
   * Get product information by ID
   */
  async getProductInfo(productId: string) {
    try {
      const product = await this.databaseService.getProductById(productId);
      if (!product) {
        return { error: 'Product not found' };
      }

      // Obter produtos relacionados baseados na categoria
      const relatedProducts = await this.databaseService.getProducts({
        category: product.category,
        limit: 5
      });

      return {
        product,
        relatedProducts: relatedProducts.filter(p => p.id !== productId),
        frequentlyBoughtTogether: [] // Implementar lógica de produtos frequentemente comprados juntos
      };
    } catch (error: any) {
      this.logger.error(`Error getting product info: ${error.message}`);
      return { error: 'Failed to get product information' };
    }
  }

  /**
   * Get user profile and history
   */
  async getUserProfile(userId: string) {
    try {
      const user = await this.databaseService.getUserById(userId);
      if (!user) {
        return { error: 'User not found' };
      }

      const [purchaseHistory, browsingHistory, recommendations] = await Promise.all([
        this.databaseService.getUserPurchaseHistory(userId),
        this.databaseService.getUserEvents(userId, 50),
        this.databaseService.getRecommendations(userId)
      ]);

      return {
        profile: {
          id: user.id,
          name: user.name,
          email: user.email,
          preferences: user.preferences,
          demographics: user.demographics,
          lastActivity: user.last_activity
        },
        purchaseHistory,
        browsingHistory,
        recommendations,
        totalPurchases: purchaseHistory.length,
        totalSpent: purchaseHistory.reduce((sum, p) => sum + p.price, 0)
      };
    } catch (error: any) {
      this.logger.error(`Error getting user profile: ${error.message}`);
      return { error: 'Failed to get user profile' };
    }
  }

  /**
   * Search products by query
   */
  async searchProducts(query: string) {
    try {
      const results = await this.databaseService.getProducts({
        search: query,
        limit: 20
      });

      return {
        query,
        results,
        total: results.length,
        categories: [...new Set(results.map(p => p.category))]
      };
    } catch (error: any) {
      this.logger.error(`Error searching products: ${error.message}`);
      return { error: 'Failed to search products' };
    }
  }

  /**
   * Get products by category
   */
  async getProductsByCategory(category: string) {
    try {
      const results = await this.databaseService.getProducts({
        category,
        limit: 50
      });

      return {
        category,
        products: results,
        total: results.length,
        priceRange: this.getPriceRangeForProducts(results)
      };
    } catch (error: any) {
      this.logger.error(`Error getting products by category: ${error.message}`);
      return { error: 'Failed to get products by category' };
    }
  }

  /**
   * Get products by price range
   */
  async getProductsByPriceRange(minPrice: number, maxPrice: number) {
    try {
      const results = await this.databaseService.getProducts({
        minPrice,
        maxPrice,
        limit: 50
      });

      return {
        priceRange: { min: minPrice, max: maxPrice },
        products: results,
        total: results.length,
        categories: [...new Set(results.map(p => p.category))]
      };
    } catch (error: any) {
      this.logger.error(`Error getting products by price range: ${error.message}`);
      return { error: 'Failed to get products by price range' };
    }
  }

  /**
   * Get product recommendations based on product ID
   */
  async getProductRecommendations(productId: string) {
    try {
      const product = await this.databaseService.getProductById(productId);
      if (!product) {
        return { error: 'Product not found' };
      }

      // Obter produtos relacionados da mesma categoria
      const relatedProducts = await this.databaseService.getProducts({
        category: product.category,
        limit: 10
      });

      // Filtrar para não incluir o produto original
      const filteredRelated = relatedProducts.filter(p => p.id !== productId);

      return {
        productId,
        relatedProducts: filteredRelated.slice(0, 5),
        frequentlyBoughtTogether: [], // TODO: Implementar lógica de análise de compras conjuntas
        totalRecommendations: filteredRelated.length
      };
    } catch (error: any) {
      this.logger.error(`Error getting product recommendations: ${error.message}`);
      return { error: 'Failed to get product recommendations' };
    }
  }

  /**
   * Get user purchase history
   */
  async getUserPurchaseHistory(userId: string) {
    try {
      const history = await this.databaseService.getUserPurchaseHistory(userId);
      
      return {
        userId,
        purchases: history,
        totalPurchases: history.length,
        totalSpent: history.reduce((sum, p) => sum + p.price, 0)
      };
    } catch (error: any) {
      this.logger.error(`Error getting user purchase history: ${error.message}`);
      return { error: 'Failed to get purchase history' };
    }
  }

  /**
   * Get all categories
   */
  async getCategories() {
    try {
      const categories = await this.databaseService.all('SELECT DISTINCT category FROM products ORDER BY category');
      
      return {
        categories: categories.map(c => c.category),
        total: categories.length,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      this.logger.error(`Error getting categories: ${error.message}`);
      return { error: 'Failed to get categories' };
    }
  }

  /**
   * Get total products count
   */
  async getTotalProducts() {
    try {
      const result = await this.databaseService.get('SELECT COUNT(*) as count FROM products');
      return result.count;
    } catch (error: any) {
      this.logger.error(`Error getting total products: ${error.message}`);
      return 0;
    }
  }

  /**
   * Get total users count
   */
  async getTotalUsers() {
    try {
      const result = await this.databaseService.get('SELECT COUNT(*) as count FROM users');
      return result.count;
    } catch (error: any) {
      this.logger.error(`Error getting total users: ${error.message}`);
      return 0;
    }
  }

  /**
   * Get trending products based on user interactions
   */
  async getTrendingProducts(limit: number = 5) {
    try {
      // Obter produtos com melhor classificação e mais avaliações
      const trending = await this.databaseService.all(`
        SELECT * FROM products 
        WHERE rating >= 4.0 AND reviews >= 10
        ORDER BY (rating * reviews) DESC 
        LIMIT ?
      `, [limit]);

      // Parse JSON fields
      const parsedTrending = trending.map(product => {
        if (product.tags) product.tags = JSON.parse(product.tags);
        if (product.metadata) product.metadata = JSON.parse(product.metadata);
        return product;
      });

      return {
        trending: parsedTrending,
        total: parsedTrending.length,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      this.logger.error(`Error getting trending products: ${error.message}`);
      return { error: 'Failed to get trending products' };
    }
  }

  /**
   * Get category statistics
   */
  async getCategoryStats() {
    try {
      const categories = await this.getCategories();
      const stats = [];

      // Verificar se categories tem a propriedade categories
      if (!categories || !categories.categories) {
        return {
          categories: [],
          totalCategories: 0,
          totalProducts: 0,
          timestamp: new Date().toISOString()
        };
      }

      for (const category of categories.categories) {
        const products = await this.databaseService.getProducts({ category });
        
        if (products.length > 0) {
          const avgPrice = products.reduce((sum, p) => sum + p.price, 0) / products.length;
          const avgRating = products.reduce((sum, p) => sum + p.rating, 0) / products.length;
          const prices = products.map(p => p.price);

          stats.push({
            category,
            productCount: products.length,
            averagePrice: Number(avgPrice.toFixed(2)),
            averageRating: Number(avgRating.toFixed(2)),
            priceRange: {
              min: Math.min(...prices),
              max: Math.max(...prices)
            }
          });
        }
      }

      return {
        categories: stats,
        totalCategories: stats.length,
        totalProducts: await this.getTotalProducts(),
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      this.logger.error(`Error getting category stats: ${error.message}`);
      return { error: 'Failed to get category statistics' };
    }
  }

  /**
   * Get user behavior analytics
   */
  async getUserBehaviorAnalytics(userId: string) {
    try {
      const user = await this.databaseService.getUserById(userId);
      if (!user) {
        return { error: 'User not found' };
      }

      const [purchaseHistory, browsingHistory] = await Promise.all([
        this.databaseService.getUserPurchaseHistory(userId),
        this.databaseService.getUserEvents(userId, 100)
      ]);

      // Calcular padrões de gastos
      const totalSpent = purchaseHistory.reduce((sum, p) => sum + p.price, 0);
      const avgPurchaseValue = totalSpent / purchaseHistory.length || 0;
      const purchaseFrequency = this.calculatePurchaseFrequency(purchaseHistory);

      // Analisar padrões de navegação
      const browsingCategories = [...new Set(browsingHistory.map(b => {
        return b.product_id; // Simplificado para este POC
      }).filter(Boolean))];

      const browsingActions = browsingHistory.reduce((acc, b) => {
        acc[b.action] = (acc[b.action] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        userId,
        totalSpent: Number(totalSpent.toFixed(2)),
        averagePurchaseValue: Number(avgPurchaseValue.toFixed(2)),
        purchaseFrequency,
        purchaseHistoryCount: purchaseHistory.length,
        browsingHistoryCount: browsingHistory.length,
        preferredCategories: browsingCategories,
        browsingActions,
        demographics: user.demographics,
        preferences: user.preferences
      };
    } catch (error: any) {
      this.logger.error(`Error getting user behavior analytics: ${error.message}`);
      return { error: 'Failed to get user behavior analytics' };
    }
  }

  /**
   * Execute complex query combining multiple criteria
   */
  async executeComplexQuery(query: {
    userId?: string;
    productId?: string;
    category?: string;
    priceRange?: { min: number; max: number };
    searchTerm?: string;
    includeRecommendations?: boolean;
    includeTrending?: boolean;
  }) {
    this.logger.log(`Executing complex query: ${JSON.stringify(query)}`);

    const results: any = {};

    // Get user data if userId provided
    if (query.userId) {
      results.userProfile = await this.getUserProfile(query.userId);
      results.userBehavior = await this.getUserBehaviorAnalytics(query.userId);
    }

    // Get product data if productId provided
    if (query.productId) {
      results.productInfo = await this.getProductInfo(query.productId);
    }

    // Search by category
    if (query.category) {
      results.categoryProducts = await this.getProductsByCategory(query.category);
    }

    // Search by price range
    if (query.priceRange) {
      results.priceRangeProducts = await this.getProductsByPriceRange(query.priceRange.min, query.priceRange.max);
    }

    // Search by term
    if (query.searchTerm) {
      results.searchResults = await this.searchProducts(query.searchTerm);
    }

    // Get recommendations if requested
    if (query.includeRecommendations && query.userId) {
      results.recommendations = await this.databaseService.getRecommendations(query.userId);
    }

    // Get trending if requested
    if (query.includeTrending) {
      results.trending = await this.getTrendingProducts();
    }

    // Get category stats
    results.categoryStats = await this.getCategoryStats();

    return {
      query,
      results,
      timestamp: new Date().toISOString(),
      totalResults: Object.keys(results).length
    };
  }

  private getPriceRangeForProducts(products: any[]) {
    if (products.length === 0) return null;
    
    const prices = products.map(p => p.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
      average: prices.reduce((sum, price) => sum + price, 0) / prices.length
    };
  }

  private calculatePurchaseFrequency(purchaseHistory: any[]) {
    if (purchaseHistory.length < 2) return 'insufficient_data';
    
    const dates = purchaseHistory.map(p => new Date(p.date)).sort((a, b) => a.getTime() - b.getTime());
    const daysBetween = (dates[dates.length - 1].getTime() - dates[0].getTime()) / (1000 * 60 * 60 * 24);
    const frequency = daysBetween / (purchaseHistory.length - 1);
    
    if (frequency < 7) return 'frequent';
    if (frequency < 30) return 'regular';
    if (frequency < 90) return 'occasional';
    return 'rare';
  }
}