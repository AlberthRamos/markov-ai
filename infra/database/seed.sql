-- Dados iniciais para testes do POC Markov AI
-- Inserir produtos de exemplo

INSERT INTO products (id, name, category, price, description, image, stock, rating, reviews, tags) VALUES
('prod_123', 'Smartphone Pro Max', 'electronics', 299.99, 'Latest smartphone with advanced camera and AI features', '/images/smartphone-pro-max.jpg', 50, 4.5, 234, '["smartphone", "camera", "AI", "flagship"]'),
('prod_124', 'Laptop AI Power', 'electronics', 1299.99, 'High-performance laptop with dedicated AI processing unit', '/images/laptop-ai-power.jpg', 25, 4.8, 156, '["laptop", "AI", "performance", "premium"]'),
('prod_125', 'Smart Watch AI', 'wearables', 399.99, 'Smart watch with AI-powered health monitoring', '/images/smart-watch-ai.jpg', 75, 4.3, 89, '["smartwatch", "health", "AI", "fitness"]'),
('prod_126', 'AI Headphones Pro', 'audio', 199.99, 'Noise-canceling headphones with AI sound optimization', '/images/ai-headphones-pro.jpg', 100, 4.6, 312, '["headphones", "audio", "AI", "noise-canceling"]'),
('prod_127', 'Smart Home Hub', 'home', 149.99, 'AI-powered smart home control center', '/images/smart-home-hub.jpg', 30, 4.2, 67, '["smarthome", "AI", "automation", "hub"]'),
('prod_128', 'AI Camera Security', 'security', 299.99, 'Security camera with AI person detection', '/images/ai-camera-security.jpg', 40, 4.7, 123, '["camera", "security", "AI", "surveillance"]'),
('prod_129', 'AI Fitness Tracker', 'fitness', 99.99, 'Fitness tracker with AI workout recommendations', '/images/ai-fitness-tracker.jpg', 60, 4.1, 45, '["fitness", "tracker", "AI", "workout"]'),
('prod_130', 'AI Learning Tablet', 'education', 449.99, 'Educational tablet with AI adaptive learning', '/images/ai-learning-tablet.jpg', 35, 4.4, 78, '["tablet", "education", "AI", "learning"]');

-- Inserir usuários de exemplo
INSERT INTO users (id, name, email, preferences, purchase_history, profile_data) VALUES
('user_001', 'João Silva', 'joao.silva@email.com', '{"categories": ["electronics", "fitness"], "price_range": [100, 500], "brands": ["Apple", "Samsung"]}', '["prod_123", "prod_129"]', '{"age": 28, "location": "São Paulo", "occupation": "Developer"}'),
('user_002', 'Maria Santos', 'maria.santos@email.com', '{"categories": ["home", "security"], "price_range": [50, 300], "brands": ["Google", "Amazon"]}', '["prod_127", "prod_128"]', '{"age": 35, "location": "Rio de Janeiro", "occupation": "Teacher"}'),
('user_003', 'Pedro Oliveira', 'pedro.oliveira@email.com', '{"categories": ["audio", "wearables"], "price_range": [100, 400], "brands": ["Sony", "Bose"]}', '["prod_125", "prod_126"]', '{"age": 42, "location": "Belo Horizonte", "occupation": "Manager"}');

-- Inserir eventos de comportamento
INSERT INTO events (id, user_id, event_type, product_id, action, context, session_id) VALUES
('evt_001', 'user_001', 'product_view', 'prod_123', 'view', '{"source": "search", "query": "smartphone AI", "device": "mobile"}', 'session_123'),
('evt_002', 'user_001', 'product_click', 'prod_123', 'click', '{"button": "details", "time_spent": 45}', 'session_123'),
('evt_003', 'user_002', 'product_view', 'prod_127', 'view', '{"source": "recommendation", "category": "home"}', 'session_456'),
('evt_004', 'user_002', 'purchase', 'prod_127', 'buy', '{"price": 149.99, "quantity": 1, "payment_method": "credit_card"}', 'session_456'),
('evt_005', 'user_003', 'product_view', 'prod_126', 'view', '{"source": "category", "category": "audio"}', 'session_789'),
('evt_006', 'user_001', 'search', NULL, 'search', '{"query": "AI smartphone", "results_count": 15}', 'session_123');

-- Inserir estados Markov para processamento
INSERT INTO markov_states (id, state_type, state_data, transition_probability, previous_state_id, next_state_id, metadata) VALUES
('markov_001', 'user_intent', '{"intent": "purchase_smartphone", "confidence": 0.8}', 0.7, NULL, 'markov_002', '{"source": "search_query", "timestamp": "2024-01-15T10:30:00Z"}'),
('markov_002', 'product_comparison', '{"products": ["prod_123", "prod_124"], "criteria": ["price", "features"]}', 0.5, 'markov_001', 'markov_003', '{"time_spent": 120, "interactions": 5}'),
('markov_003', 'purchase_decision', '{"decision": "pending", "factors": ["price", "reviews"]}', 0.3, 'markov_002', NULL, '{"confidence": 0.6, "external_factors": ["budget", "needs"]}');

-- Inserir recomendações geradas por IA
INSERT INTO recommendations (id, user_id, product_id, recommendation_type, score, reason, context, expires_at) VALUES
('rec_001', 'user_001', 'prod_124', 'collaborative_filtering', 0.85, 'Users with similar preferences also viewed this', '{"similar_users": ["user_003"], "common_interests": ["AI", "technology"]}', '2024-02-15T00:00:00Z'),
('rec_002', 'user_002', 'prod_128', 'content_based', 0.92, 'Matches your home automation preferences', '{"category_match": true, "feature_alignment": 0.9}', '2024-02-15T00:00:00Z'),
('rec_003', 'user_003', 'prod_126', 'trending', 0.78, 'Popular in audio category this week', '{"trend_score": 0.85, "category_rank": 2}', '2024-02-15T00:00:00Z');