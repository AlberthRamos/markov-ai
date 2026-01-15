import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as sqlite3 from 'sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private db!: sqlite3.Database;
  private dbPath: string;

  constructor() {
    // Criar diretório de dados se não existir
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    this.dbPath = path.join(dataDir, 'markov-ai-poc.db');
    this.logger.log(`Inicializando banco de dados SQLite em: ${this.dbPath}`);
  }

  async onModuleInit() {
    try {
      await this.initializeDatabase();
      this.logger.log('Banco de dados SQLite inicializado com sucesso');
    } catch (error: any) {
      this.logger.error('Erro ao inicializar banco de dados:', error);
      throw error;
    }
  }

  private async initializeDatabase() {
    return new Promise<void>((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err: any) => {
        if (err) {
          reject(err);
        } else {
          this.logger.log('Conexão SQLite estabelecida');
          resolve();
        }
      });
    }).then(() => {
      return this.run('PRAGMA foreign_keys = ON');
    }).then(() => {
      return this.createTables();
    }).then(() => {
      return this.seedInitialData();
    });
  }

  private async createTables() {
    const schemaPath = path.join(process.cwd(), '..', '..', 'infra', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Executar cada instrução SQL separadamente
    const statements = schema.split(';').filter(stmt => stmt.trim().length > 0);
    
    for (const statement of statements) {
      await this.run(statement);
    }
    
    this.logger.log('Tabelas criadas com sucesso');
  }

  private async seedInitialData() {
    // Verificar se já existem dados
    const count = await this.get('SELECT COUNT(*) as count FROM products');
    
    if (count.count === 0) {
      const seedPath = path.join(process.cwd(), '..', '..', 'infra', 'database', 'seed.sql');
      const seedData = fs.readFileSync(seedPath, 'utf8');
      
      // Executar cada instrução de inserção separadamente
      const statements = seedData.split(';').filter(stmt => 
        stmt.trim().length > 0 && !stmt.trim().startsWith('--')
      );
      
      for (const statement of statements) {
        await this.run(statement);
      }
      
      this.logger.log('Dados iniciais inseridos com sucesso');
    } else {
      this.logger.log('Dados já existem, pulando seed');
    }
  }

  // Métodos utilitários promisificados - tornados públicos para uso geral
  async run(sql: string, params: any[] = []): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err: any) {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async get(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err: any, row: any) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  async all(sql: string, params: any[] = []): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err: any, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Métodos específicos para o POC
  async getProductById(id: string): Promise<any> {
    const product = await this.get('SELECT * FROM products WHERE id = ?', [id]);
    if (product) {
      // Parse JSON fields
      if (product.tags) product.tags = JSON.parse(product.tags);
      if (product.metadata) product.metadata = JSON.parse(product.metadata);
    }
    return product;
  }

  async getProducts(filters: any = {}): Promise<any[]> {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params: any[] = [];
    
    if (filters.category) {
      sql += ' AND category = ?';
      params.push(filters.category);
    }
    
    if (filters.minPrice) {
      sql += ' AND price >= ?';
      params.push(filters.minPrice);
    }
    
    if (filters.maxPrice) {
      sql += ' AND price <= ?';
      params.push(filters.maxPrice);
    }
    
    if (filters.minRating) {
      sql += ' AND rating >= ?';
      params.push(filters.minRating);
    }
    
    if (filters.inStock !== undefined) {
      sql += ' AND stock > 0';
    }
    
    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }
    
    const products = await this.all(sql, params);
    
    // Parse JSON fields for all products
    return products.map(product => {
      if (product.tags) product.tags = JSON.parse(product.tags);
      if (product.metadata) product.metadata = JSON.parse(product.metadata);
      return product;
    });
  }

  async getUserById(id: string): Promise<any> {
    const user = await this.get('SELECT * FROM users WHERE id = ?', [id]);
    if (user) {
      // Parse JSON fields
      if (user.preferences) user.preferences = JSON.parse(user.preferences);
      if (user.purchase_history) user.purchase_history = JSON.parse(user.purchase_history);
      if (user.profile_data) user.profile_data = JSON.parse(user.profile_data);
    }
    return user;
  }

  async getUserEvents(userId: string, limit: number = 50): Promise<any[]> {
    const events = await this.all(
      'SELECT * FROM events WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?',
      [userId, limit]
    );
    
    return events.map(event => {
      if (event.context) event.context = JSON.parse(event.context);
      return event;
    });
  }

  async getUserPurchaseHistory(userId: string): Promise<any[]> {
    const user = await this.getUserById(userId);
    if (!user || !user.purchase_history) return [];
    
    const productIds = user.purchase_history;
    if (productIds.length === 0) return [];
    
    const placeholders = productIds.map(() => '?').join(',');
    const products = await this.all(
      `SELECT * FROM products WHERE id IN (${placeholders})`,
      productIds
    );
    
    return products.map(product => {
      if (product.tags) product.tags = JSON.parse(product.tags);
      if (product.metadata) product.metadata = JSON.parse(product.metadata);
      return product;
    });
  }

  async getRecommendations(userId: string, limit: number = 10): Promise<any[]> {
    const recommendations = await this.all(
      `SELECT r.*, p.name as product_name, p.price, p.image, p.rating 
       FROM recommendations r 
       JOIN products p ON r.product_id = p.id 
       WHERE r.user_id = ? AND (r.expires_at IS NULL OR r.expires_at > datetime('now'))
       ORDER BY r.score DESC 
       LIMIT ?`,
      [userId, limit]
    );
    
    return recommendations.map(rec => {
      if (rec.context) rec.context = JSON.parse(rec.context);
      return rec;
    });
  }

  async getMarkovStates(stateType?: string): Promise<any[]> {
    let sql = 'SELECT * FROM markov_states';
    const params: any[] = [];
    
    if (stateType) {
      sql += ' WHERE state_type = ?';
      params.push(stateType);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    const states = await this.all(sql, params);
    
    return states.map(state => {
      if (state.state_data) state.state_data = JSON.parse(state.state_data);
      if (state.metadata) state.metadata = JSON.parse(state.metadata);
      return state;
    });
  }

  async getStoreStats(): Promise<any> {
    const [totalProducts, totalUsers, totalEvents] = await Promise.all([
      this.get('SELECT COUNT(*) as count FROM products'),
      this.get('SELECT COUNT(*) as count FROM users'),
      this.get('SELECT COUNT(*) as count FROM events')
    ]);

    const categories = await this.all(
      'SELECT category, COUNT(*) as count FROM products GROUP BY category'
    );

    const topRatedProducts = await this.all(
      'SELECT name, rating, reviews FROM products WHERE rating >= 4.0 ORDER BY rating DESC, reviews DESC LIMIT 5'
    );

    return {
      totalProducts: totalProducts.count,
      totalUsers: totalUsers.count,
      totalEvents: totalEvents.count,
      categories: categories,
      topRatedProducts: topRatedProducts,
      lastUpdated: new Date().toISOString()
    };
  }

  // Métodos para inserir dados (úteis para testes)
  async insertEvent(userId: string, eventType: string, action: string, productId?: string, context?: any): Promise<void> {
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const sessionId = `session_${Date.now()}`;
    
    await this.run(
      'INSERT INTO events (id, user_id, event_type, product_id, action, context, session_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [eventId, userId, eventType, productId || null, action, JSON.stringify(context || {}), sessionId]
    );
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.close((err: any) => {
        if (err) {
          reject(err);
        } else {
          this.logger.log('Conexão SQLite fechada');
          resolve();
        }
      });
    });
  }
}