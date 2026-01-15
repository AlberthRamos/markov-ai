/**
 * 🚀 PONTO DE ENTRADA PRINCIPAL - GOOGLE AGENT KIT SERVICE
 * 
 * Este é o arquivo principal que inicia o microserviço mais importante do sistema.
 * Responsável por:
 * - Inicializar o servidor NestJS
 * - Configurar validação global de dados
 * - Habilitar CORS para comunicação com frontend
 * - Iniciar escuta na porta 3004
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  // Criar instância da aplicação NestJS com módulo principal
  const app = await NestFactory.create(AppModule);
  
  // 🔧 CONFIGURAÇÃO GLOBAL DE VALIDAÇÃO
  // Garante que todos os dados recebidos sejam validados automaticamente
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,      // Remove propriedades não definidas nos DTOs
    transform: true,      // Transforma tipos automaticamente
  }));

  // 🔓 CONFIGURAÇÃO CORS - IMPORTANTE PARA COMUNICAÇÃO FRONTEND/BACKEND
  // Permite que o frontend acesse este serviço sem bloqueios de segurança
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3003'], // Portas do frontend
    credentials: true, // Permite envio de cookies e headers de autenticação
  });

  // 🌐 INICIAR SERVIDOR NA PORTA CONFIGURADA
  const port = process.env.PORT || 3004;
  await app.listen(port);
  
  // ✅ CONFIRMAÇÃO DE INICIALIZAÇÃO
  console.log(`🎯 Google Agent Kit Service rodando na porta ${port}`);
  console.log(`🔗 Health check: http://localhost:${port}/health`);
}

// Iniciar aplicação
bootstrap();