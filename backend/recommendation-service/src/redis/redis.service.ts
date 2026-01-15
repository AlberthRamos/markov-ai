import { Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private mockData: Map<string, any> = new Map();

  constructor() {
    try {
      this.client = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        keyPrefix: 'markov:',
        maxRetriesPerRequest: 3,
        lazyConnect: true,
        retryStrategy: (times) => {
          if (times > 3) {
            this.logger.warn('Redis não disponível, usando mock');
            return null;
          }
          return Math.min(times * 50, 2000);
        }
      });

      this.client.on('error', (error) => {
        this.logger.warn('Redis erro, usando modo mock:', error.message);
        this.client = null;
      });

      this.client.on('connect', () => {
        this.logger.log('Conectado ao Redis');
      });

      // Tenta conectar
      this.client.connect().catch(() => {
        this.logger.warn('Redis não disponível, inicializando em modo mock');
        this.client = null;
      });
    } catch (error) {
      this.logger.warn('Redis não disponível, inicializando em modo mock');
      this.client = null;
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.client) {
      return this.client.get(key);
    } else {
      // Modo mock
      const value = this.mockData.get(key);
      return value ? JSON.stringify(value) : null;
    }
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    if (this.client) {
      return this.client.hgetall(key);
    } else {
      // Modo mock
      const value = this.mockData.get(key);
      return value || {};
    }
  }

  async set(key: string, value: string): Promise<void> {
    if (this.client) {
      await this.client.set(key, value);
    } else {
      // Modo mock
      this.mockData.set(key, JSON.parse(value));
    }
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    if (this.client) {
      await this.client.hset(key, field, value);
    } else {
      // Modo mock
      const current = this.mockData.get(key) || {};
      current[field] = value;
      this.mockData.set(key, current);
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.disconnect();
    }
  }
}