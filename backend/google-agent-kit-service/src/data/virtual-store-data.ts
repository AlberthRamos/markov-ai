export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  stock: number;
  rating: number;
  reviews: number;
  tags: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  preferences: string[];
  purchaseHistory: Purchase[];
  browsingHistory: BrowsingEvent[];
  demographics: {
    age: number;
    location: string;
    income: string;
  };
}

export interface Purchase {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  date: string;
  rating?: number;
}

export interface BrowsingEvent {
  id: string;
  productId: string;
  action: string;
  timestamp: string;
  context: any;
}

export const products: Product[] = [
  {
    id: 'prod_123',
    name: 'Smartphone Pro Max',
    category: 'electronics',
    price: 299.99,
    description: 'Latest smartphone with advanced camera and AI features',
    image: '/images/smartphone-pro-max.jpg',
    stock: 50,
    rating: 4.5,
    reviews: 234,
    tags: ['smartphone', 'camera', 'AI', 'flagship']
  },
  {
    id: 'prod_124',
    name: 'Wireless Charger',
    category: 'electronics',
    price: 49.99,
    description: 'Fast wireless charging pad with LED indicator',
    image: '/images/wireless-charger.jpg',
    stock: 100,
    rating: 4.2,
    reviews: 89,
    tags: ['wireless', 'charging', 'accessory']
  },
  {
    id: 'prod_125',
    name: 'Smartphone Case Pro',
    category: 'accessories',
    price: 29.99,
    description: 'Premium protection case with shock absorption',
    image: '/images/smartphone-case-pro.jpg',
    stock: 200,
    rating: 4.7,
    reviews: 156,
    tags: ['case', 'protection', 'premium']
  },
  {
    id: 'prod_126',
    name: 'Bluetooth Headphones',
    category: 'electronics',
    price: 149.99,
    description: 'Noise-canceling wireless headphones with premium sound',
    image: '/images/bluetooth-headphones.jpg',
    stock: 75,
    rating: 4.4,
    reviews: 312,
    tags: ['bluetooth', 'headphones', 'wireless', 'audio']
  },
  {
    id: 'prod_127',
    name: 'Screen Protector',
    category: 'accessories',
    price: 19.99,
    description: 'Tempered glass screen protector with anti-fingerprint coating',
    image: '/images/screen-protector.jpg',
    stock: 300,
    rating: 4.1,
    reviews: 445,
    tags: ['screen', 'protection', 'glass']
  }
];

export const users: User[] = [
  {
    id: 'user_123',
    name: 'João Silva',
    email: 'joao.silva@email.com',
    preferences: ['electronics', 'technology', 'gadgets'],
    purchaseHistory: [
      {
        id: 'purchase_1',
        productId: 'prod_123',
        quantity: 1,
        price: 299.99,
        date: '2024-12-15T10:30:00Z',
        rating: 5
      },
      {
        id: 'purchase_2',
        productId: 'prod_124',
        quantity: 1,
        price: 49.99,
        date: '2024-12-20T14:15:00Z',
        rating: 4
      }
    ],
    browsingHistory: [
      {
        id: 'browse_1',
        productId: 'prod_125',
        action: 'view',
        timestamp: '2025-01-10T09:20:00Z',
        context: { source: 'search', query: 'smartphone accessories' }
      },
      {
        id: 'browse_2',
        productId: 'prod_126',
        action: 'add_to_cart',
        timestamp: '2025-01-12T16:45:00Z',
        context: { source: 'recommendation' }
      }
    ],
    demographics: {
      age: 28,
      location: 'São Paulo, SP',
      income: 'medium'
    }
  },
  {
    id: 'user_456',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    preferences: ['accessories', 'fashion', 'style'],
    purchaseHistory: [
      {
        id: 'purchase_3',
        productId: 'prod_127',
        quantity: 2,
        price: 39.98,
        date: '2024-11-25T11:20:00Z',
        rating: 4
      }
    ],
    browsingHistory: [
      {
        id: 'browse_3',
        productId: 'prod_125',
        action: 'view',
        timestamp: '2025-01-08T13:30:00Z',
        context: { source: 'category_browse', category: 'accessories' }
      }
    ],
    demographics: {
      age: 32,
      location: 'Rio de Janeiro, RJ',
      income: 'high'
    }
  }
];

export const categories = [
  'electronics',
  'accessories',
  'fashion',
  'home',
  'sports',
  'books',
  'toys'
];

export const priceRanges = [
  { min: 0, max: 50, label: 'Budget' },
  { min: 50, max: 100, label: 'Mid-range' },
  { min: 100, max: 300, label: 'Premium' },
  { min: 300, max: Infinity, label: 'Luxury' }
];

export function getProductById(id: string): Product | undefined {
  return products.find(p => p.id === id);
}

export function getUserById(id: string): User | undefined {
  return users.find(u => u.id === id);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter(p => p.category === category);
}

export function getProductsByPriceRange(min: number, max: number): Product[] {
  return products.filter(p => p.price >= min && p.price <= max);
}

export function getUserPurchaseHistory(userId: string): Purchase[] {
  const user = getUserById(userId);
  return user?.purchaseHistory || [];
}

export function getUserBrowsingHistory(userId: string): BrowsingEvent[] {
  const user = getUserById(userId);
  return user?.browsingHistory || [];
}

export function getRelatedProducts(productId: string): Product[] {
  const product = getProductById(productId);
  if (!product) return [];
  
  return products.filter(p => 
    p.id !== productId && 
    (p.category === product.category || p.tags.some(tag => product.tags.includes(tag)))
  ).slice(0, 3);
}

export function getFrequentlyBoughtTogether(productId: string): Product[] {
  const product = getProductById(productId);
  if (!product) return [];
  
  // Mock logic for frequently bought together
  const combinations = {
    'prod_123': ['prod_125', 'prod_127'], // Smartphone + Case + Screen Protector
    'prod_124': ['prod_123'], // Wireless Charger + Smartphone
    'prod_125': ['prod_127'], // Case + Screen Protector
    'prod_126': ['prod_123'], // Headphones + Smartphone
    'prod_127': ['prod_125'] // Screen Protector + Case
  };
  
  const relatedIds = combinations[productId as keyof typeof combinations] || [];
  return relatedIds.map(id => getProductById(id)).filter(Boolean) as Product[];
}

export function searchProducts(query: string): Product[] {
  const lowercaseQuery = query.toLowerCase();
  return products.filter(p => 
    p.name.toLowerCase().includes(lowercaseQuery) ||
    p.description.toLowerCase().includes(lowercaseQuery) ||
    p.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery)) ||
    p.category.toLowerCase().includes(lowercaseQuery)
  );
}

export function getUserRecommendations(userId: string): Product[] {
  const user = getUserById(userId);
  if (!user) return [];
  
  // Based on purchase history and preferences
  const recommendations: Product[] = [];
  
  // Add products from preferred categories
  user.preferences.forEach(pref => {
    const categoryProducts = getProductsByCategory(pref);
    recommendations.push(...categoryProducts.slice(0, 2));
  });
  
  // Add related products from purchase history
  user.purchaseHistory.forEach(purchase => {
    const related = getRelatedProducts(purchase.productId);
    recommendations.push(...related);
  });
  
  // Remove duplicates and products already purchased
  const purchasedIds = user.purchaseHistory.map(p => p.productId);
  const uniqueRecommendations = recommendations.filter((product, index, self) => 
    index === self.findIndex(p => p.id === product.id) && !purchasedIds.includes(product.id)
  );
  
  return uniqueRecommendations.slice(0, 5);
}