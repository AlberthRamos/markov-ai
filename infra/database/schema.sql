-- Estrutura do banco de dados SQLite para POC Markov AI
-- Banco de dados simples e eficiente para testes

-- Tabela de produtos
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    image TEXT,
    stock INTEGER DEFAULT 0,
    rating REAL DEFAULT 0,
    reviews INTEGER DEFAULT 0,
    tags TEXT, -- JSON array armazenado como string
    metadata TEXT, -- JSON object armazenado como string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    preferences TEXT, -- JSON object armazenado como string
    purchase_history TEXT, -- JSON array armazenado como string
    profile_data TEXT, -- JSON object armazenado como string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de eventos (para tracking de comportamento)
CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    product_id TEXT,
    action TEXT NOT NULL,
    context TEXT, -- JSON object armazenado como string
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    session_id TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Tabela de estados Markov (para processamento de cadeias)
CREATE TABLE IF NOT EXISTS markov_states (
    id TEXT PRIMARY KEY,
    state_type TEXT NOT NULL,
    state_data TEXT NOT NULL, -- JSON object armazenado como string
    transition_probability REAL DEFAULT 0,
    previous_state_id TEXT,
    next_state_id TEXT,
    metadata TEXT, -- JSON object armazenado como string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (previous_state_id) REFERENCES markov_states(id),
    FOREIGN KEY (next_state_id) REFERENCES markov_states(id)
);

-- Tabela de recomendações
CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    recommendation_type TEXT NOT NULL,
    score REAL DEFAULT 0,
    reason TEXT,
    context TEXT, -- JSON object armazenado como string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating);
CREATE INDEX IF NOT EXISTS idx_events_user_id ON events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_markov_states_type ON markov_states(state_type);
CREATE INDEX IF NOT EXISTS idx_recommendations_user_id ON recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_product_id ON recommendations(product_id);