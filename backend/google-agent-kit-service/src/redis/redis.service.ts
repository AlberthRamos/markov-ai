import { Injectable, Logger } from '@nestjs/common';

interface RedisClient {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  setEx(key: string, ttl: number, value: string): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<number>;
  connect(): Promise<void>;
  on(event: string, callback: (err?: any) => void): void;
}

type RedisClientType = RedisClient;

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private client: RedisClientType | null = null;
  private isConnected = false;

  constructor() {
    this.connect();
  }

  private async connect(): Promise<void> {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      
      // Mock Redis client para desenvolvimento local
      this.client = {
        get: async () => null,
        set: async () => {},
        setEx: async () => {},
        del: async () => {},
        exists: async () => 0,
        connect: async () => {},
        on: (event: string, callback: (err?: any) => void) => {
          if (event === 'error') {
            // Simular erro de conexão para mock mode
            callback(new Error('Mock Redis - conexão não disponível'));
          }
          if (event === 'connect') {
            // Não chamar callback de conexão em mock mode
          }
        }
      } as RedisClientType;
      
      this.client.on('error', (err: any) => {
        this.logger.warn(`Redis connection error: ${err.message}`);
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        this.logger.log('Redis client connected');
        this.isConnected = true;
      });

      await this.client.connect();
    } catch (error: any) {
      this.logger.warn(`Redis connection failed, using mock mode: ${error.message}`);
      this.isConnected = false;
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.isConnected || !this.client) {
      this.logger.debug(`Mock GET: ${key}`);
      return null;
    }
    
    try {
      return await this.client.get(key);
    } catch (error: any) {
      this.logger.warn(`Redis GET error: ${error.message}`);
      return null;
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (!this.isConnected || !this.client) {
      this.logger.debug(`Mock SET: ${key} = ${value}`);
      return;
    }
    
    try {
      if (ttlSeconds) {
        await this.client.setEx(key, ttlSeconds, value);
      } else {
        await this.client.set(key, value);
      }
    } catch (error: any) {
      this.logger.warn(`Redis SET error: ${error.message}`);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.isConnected || !this.client) {
      this.logger.debug(`Mock DEL: ${key}`);
      return;
    }
    
    try {
      await this.client.del(key);
    } catch (error: any) {
      this.logger.warn(`Redis DEL error: ${error.message}`);
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!this.isConnected || !this.client) {
      this.logger.debug(`Mock EXISTS: ${key} = false`);
      return false;
    }
    
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error: any) {
      this.logger.warn(`Redis EXISTS error: ${error.message}`);
      return false;
    }
  }

  isHealthy(): boolean {
    return this.isConnected;
  }
}