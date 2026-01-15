# 🚀 POC - Sistema de Loja Virtual com IA

## 📋 Visão Geral

Esta é uma **Prova de Conceito (POC)** de um sistema de e-commerce inteligente que integra:
- **Frontend React/Next.js** com interface moderna e responsiva
- **Backend NestJS** com microserviços especializados
- **IA Avançada** via Google Agent Kit para personalização
- **Análise de Comportamento** em tempo real
- **Recomendações Inteligentes** baseadas em padrões de uso

## 🏗️ Arquitetura do Sistema

```
📁 Sistema de Loja Virtual com IA
├── 📂 frontend/                    # Aplicação React/Next.js
│   ├── 📂 src/
│   │   ├── 📂 components/store/     # Componentes da loja
│   │   ├── 📂 hooks/                # Hooks personalizados
│   │   ├── 📂 services/             # Integração com backend
│   │   └── 📂 types/                # Tipos TypeScript
│   └── 📂 .next/                    # Build de desenvolvimento
├── 📂 backend/
│   └── 📂 google-agent-kit-service/ # Microserviço NestJS
│       ├── 📂 src/
│       │   ├── 📂 controllers/      # Endpoints REST
│       │   ├── 📂 services/         # Lógica de negócio
│       │   └── 📄 main.ts          # Ponto de entrada
│       └── 📂 dist/                  # Código compilado
└── 📄 DOCUMENTACAO_ARQUITETURA.md   # Documentação detalhada
```

## 🎯 Funcionalidades Principais

### 1. **Loja Virtual Inteligente** (`frontend`)
- ✅ Catálogo de produtos tecnológicos
- ✅ Sistema de recomendações em tempo real
- ✅ Análise de sentimento do usuário
- ✅ Tracking de eventos com IA
- ✅ Interface responsiva e moderna

### 2. **Google Agent Kit Service** (`backend`)
- ✅ Processamento de eventos com IA
- ✅ Análise de dados e sentimentos
- ✅ Geração de recomendações personalizadas
- ✅ API REST documentada
- ✅ Integração com SQLite

### 3. **Sistema de IA Avançado**
- ✅ Análise de padrões de comportamento
- ✅ Predição de preferências
- ✅ Recomendações contextuais
- ✅ Processamento em tempo real
- ✅ Markov Chain Analysis

## 🚀 Instruções de Execução

### 📋 Pré-requisitos

```bash
# Node.js (versão 18 ou superior)
node --version

# npm ou yarn
npm --version
```

### 🔧 Instalação e Configuração

#### 1. **Instalar dependências do Backend**
```bash
cd backend/google-agent-kit-service
npm install
```

#### 2. **Instalar dependências do Frontend**
```bash
cd frontend
npm install
```

#### 3. **Iniciar o Backend (Microserviço)**
```bash
cd backend/google-agent-kit-service
npm run start:dev
```
- ✅ Servidor iniciado na porta **3004**
- ✅ Health check disponível em: `http://localhost:3004/health`
- ✅ Documentação da API: `http://localhost:3004/api`

#### 4. **Iniciar o Frontend (Em outro terminal)**
```bash
cd frontend
npm run dev
```
- ✅ Aplicação disponível em: `http://localhost:3000`
- ✅ Interface de loja virtual pronta

## 📡 Endpoints da API

### **Health Check**
```http
GET http://localhost:3004/health
```

### **Processar Evento com IA**
```http
POST http://localhost:3004/api/agent/process
Content-Type: application/json

{
  "userId": "user-123",
  "eventType": "view",
  "action": "product_view",
  "context": {
    "productId": "prod-456",
    "category": "electronics"
  }
}
```

### **Analisar Dados com IA**
```http
POST http://localhost:3004/api/agent/analyze
Content-Type: application/json

{
  "data": {
    "text": "Ótimo produto, muito satisfeito!",
    "userId": "user-123"
  },
  "analysisType": "sentiment"
}
```

### **Chat com IA**
```http
POST http://localhost:3004/api/agent/chat
Content-Type: application/json

{
  "message": "Recomende produtos de tecnologia",
  "context": {
    "userId": "user-123",
    "preferences": ["electronics", "AI"]
  }
}
```

### **Consultar Dados do Usuário**
```http
GET http://localhost:3004/api/agent/data/:userId
```

## 🧠 Fluxo de IA e Recomendações

### **1. Coleta de Dados**
```
Usuário visualiza produto → Evento capturado → IA processa → Recomendações atualizadas
```

### **2. Análise de Comportamento**
```
Padrões de navegação → Markov Chain → Predições → Personalização
```

### **3. Sistema de Recomendação**
```
Histórico + Contexto + IA → Produtos relevantes → Interface atualizada
```

## 🎨 Interface do Frontend

### **Componentes Principais**
- **StoreContainer**: Container principal com lógica de IA
- **ProductCard**: Cards de produtos com recomendações
- **RecommendationList**: Lista de recomendações personalizadas
- **UserProfile**: Perfil do usuário com analytics
- **MarkovAnalysis**: Análise de padrões de comportamento

### **Funcionalidades da Interface**
- ✅ Visualização de produtos com classificações
- ✅ Sistema de carrinho de compras
- ✅ Recomendações em tempo real
- ✅ Analytics do usuário
- ✅ Análise de sentimento

## 🔍 Testes e Validação

### **Testar Backend**
```bash
# Health check
curl http://localhost:3004/health

# Testar processamento de evento
curl -X POST http://localhost:3004/api/agent/process \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","eventType":"view","action":"test"}'
```

### **Testar Frontend**
1. Acessar `http://localhost:3000`
2. Navegar pelos produtos
3. Verificar recomendações atualizadas
4. Observar analytics em tempo real

## 📊 Performance e Otimização

### **Frontend (React/Next.js)**
- ✅ `useCallback` para funções de evento
- ✅ `useMemo` para cálculos pesados
- ✅ Lazy loading de componentes
- ✅ Otimização de re-renders

### **Backend (NestJS)**
- ✅ Arquitetura modular e escalável
- ✅ Validação de dados com ValidationPipe
- ✅ Tratamento de erros global
- ✅ Logging estruturado

## 🛠️ Tecnologias Utilizadas

### **Frontend**
- **React 18** com Next.js 14
- **TypeScript** para type safety
- **Tailwind CSS** para estilização
- **Axios** para requisições HTTP

### **Backend**
- **NestJS** framework modular
- **TypeScript** para desenvolvimento
- **SQLite** para persistência
- **Class Validator** para validação

### **IA e Analytics**
- **Google Agent Kit** para processamento IA
- **Markov Chains** para análise de padrões
- **Análise de Sentimento** para insights
- **Processamento em Tempo Real**

## 📁 Estrutura de Arquivos Essenciais

```
✅ Arquivos Funcionais Mantidos:
├── backend/google-agent-kit-service/
│   ├── src/main.ts                  # Servidor NestJS
│   ├── src/google-agent.controller.ts # Endpoints REST
│   ├── src/services/database.service.ts # SQLite e lógica
│   └── dist/                        # Código compilado
├── frontend/
│   ├── src/components/store/StoreContainer.tsx # Componente principal
│   ├── src/hooks/useStore.ts        # Hook de estado global
│   ├── src/services/google-agent.ts # Cliente API
│   └── .next/                       # Build Next.js
└── DOCUMENTACAO_ARQUITETURA.md       # Documentação técnica
```

## 🚀 Próximos Passos para Produção

### **Escalabilidade**
- [ ] Adicionar Redis para cache
- [ ] Implementar filas para processamento assíncrono
- [ ] Adicionar PostgreSQL para dados em produção

### **Funcionalidades Avançadas**
- [ ] Sistema de autenticação completo
- [ ] Integração com gateways de pagamento
- [ ] Dashboard administrativo
- [ ] API GraphQL

### **Monitoramento**
- [ ] Adicionar Prometheus e Grafana
- [ ] Implementar health checks detalhados
- [ ] Adicionar APM (Application Performance Monitoring)

## 📞 Suporte e Contribuição

Esta é uma POC desenvolvida para demonstração de:
- ✅ Integração de IA em e-commerce
- ✅ Arquitetura de microserviços
- ✅ React com performance otimizada
- ✅ NestJS com boas práticas

**Status**: ✅ **Funcional e Pronta para Demonstração**

---

**🎯 Objetivo Alcançado**: Sistema completo de loja virtual com IA para personalização e recomendações em tempo real.