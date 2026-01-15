import { Injectable, Logger } from '@nestjs/common';

interface LearningPattern {
  pattern: string;
  confidence: number;
  frequency: number;
  lastSeen: Date;
  metadata: Record<string, any>;
}

interface UserProfile {
  userId: string;
  patterns: LearningPattern[];
  preferences: Record<string, any>;
  totalInteractions: number;
  lastActivity: Date;
}

@Injectable()
export class LearningService {
  private readonly logger = new Logger(LearningService.name);
  private userProfiles: Map<string, UserProfile> = new Map();
  private globalPatterns: Map<string, LearningPattern> = new Map();

  // Aprendizagem baseada em eventos - otimizada e simples
  async learnFromEvent(userId: string, event: any): Promise<void> {
    try {
      const profile = this.getOrCreateProfile(userId);
      
      // Extrair padrão simples do evento
      const pattern = this.extractPattern(event);
      if (!pattern) return;

      // Atualizar padrão do usuário
      this.updateUserPattern(profile, pattern);
      
      // Atualizar padrão global
      this.updateGlobalPattern(pattern);
      
      profile.totalInteractions++;
      profile.lastActivity = new Date();
      
      this.logger.debug(`Aprendido padrão: ${pattern.pattern} para usuário: ${userId}`);
    } catch (error: any) {
      this.logger.error(`Erro na aprendizagem: ${error.message}`);
    }
  }

  // Gerar recomendação baseada em aprendizado
  async generateRecommendation(userId: string, context: any): Promise<any> {
    const profile = this.userProfiles.get(userId);
    if (!profile) {
      return this.getDefaultRecommendation();
    }

    // Ordenar padrões por confiança e frequência
    const topPatterns = profile.patterns
      .sort((a, b) => (b.confidence * b.frequency) - (a.confidence * a.frequency))
      .slice(0, 3);

    if (topPatterns.length === 0) {
      return this.getDefaultRecommendation();
    }

    const bestPattern = topPatterns[0];
    
    return {
      type: 'personalized',
      recommendation: this.buildRecommendation(bestPattern),
      confidence: bestPattern.confidence,
      reason: `Baseado em seu padrão de ${bestPattern.pattern}`,
      alternatives: topPatterns.slice(1).map(p => this.buildRecommendation(p)),
    };
  }

  // Obter insights de aprendizado
  getLearningInsights(userId?: string): any {
    const totalUsers = this.userProfiles.size;
    const totalPatterns = this.globalPatterns.size;
    const avgConfidence = this.calculateAverageConfidence();
    
    const userProfile = userId ? this.userProfiles.get(userId) : null;
    
    return {
      totalUsers,
      totalPatterns,
      averageConfidence: avgConfidence,
      topGlobalPatterns: this.getTopGlobalPatterns(5),
      learningStats: this.getLearningStats(),
      userProfile: userProfile ? {
        userId: userProfile.userId,
        totalInteractions: userProfile.totalInteractions,
        patternCount: userProfile.patterns.length,
        topPatterns: userProfile.patterns.slice(0, 3),
      } : null,
    };
  }

  private getOrCreateProfile(userId: string): UserProfile {
    if (!this.userProfiles.has(userId)) {
      this.userProfiles.set(userId, {
        userId,
        patterns: [],
        preferences: {},
        totalInteractions: 0,
        lastActivity: new Date(),
      });
    }
    return this.userProfiles.get(userId)!;
  }

  private extractPattern(event: any): LearningPattern | null {
    if (!event.action || !event.eventType) {
      return null;
    }

    // Padrão simples: ação + tipo de evento
    const pattern = `${event.eventType}:${event.action}`;
    
    return {
      pattern,
      confidence: 0.5, // Confiança inicial
      frequency: 1,
      lastSeen: new Date(),
      metadata: {
        context: event.context || {},
        timestamp: event.timestamp || Date.now(),
      },
    };
  }

  private updateUserPattern(profile: UserProfile, newPattern: LearningPattern): void {
    const existingPattern = profile.patterns.find(p => p.pattern === newPattern.pattern);
    
    if (existingPattern) {
      // Incrementar frequência e ajustar confiança
      existingPattern.frequency++;
      existingPattern.confidence = Math.min(1.0, existingPattern.confidence + 0.1);
      existingPattern.lastSeen = new Date();
      existingPattern.metadata = { ...existingPattern.metadata, ...newPattern.metadata };
    } else {
      // Adicionar novo padrão
      profile.patterns.push(newPattern);
    }

    // Manter apenas os 10 padrões mais relevantes
    if (profile.patterns.length > 10) {
      profile.patterns.sort((a, b) => (b.confidence * b.frequency) - (a.confidence * a.frequency));
      profile.patterns = profile.patterns.slice(0, 10);
    }
  }

  private updateGlobalPattern(pattern: LearningPattern): void {
    const existingPattern = this.globalPatterns.get(pattern.pattern);
    
    if (existingPattern) {
      existingPattern.frequency++;
      existingPattern.confidence = Math.min(1.0, existingPattern.confidence + 0.05);
      existingPattern.lastSeen = new Date();
    } else {
      this.globalPatterns.set(pattern.pattern, { ...pattern });
    }
  }

  private buildRecommendation(pattern: LearningPattern): any {
    const [eventType, action] = pattern.pattern.split(':');
    
    const recommendations = {
      'view:add_to_cart': { action: 'complete_purchase', urgency: 'medium' },
      'view:view': { action: 'explore_similar', urgency: 'low' },
      'purchase:purchase': { action: 'buy_again', urgency: 'low' },
      'search:view': { action: 'refine_search', urgency: 'medium' },
    };
    
    return (recommendations as any)[pattern.pattern] || { action: 'explore', urgency: 'low' };
  }

  private getDefaultRecommendation(): any {
    return {
      type: 'default',
      recommendation: { action: 'explore_popular', urgency: 'low' },
      confidence: 0.3,
      reason: 'Recomendação inicial',
      alternatives: [],
    };
  }

  private calculateAverageConfidence(): number {
    if (this.globalPatterns.size === 0) return 0;
    
    const totalConfidence = Array.from(this.globalPatterns.values())
      .reduce((sum, pattern) => sum + pattern.confidence, 0);
    
    return totalConfidence / this.globalPatterns.size;
  }

  private getTopGlobalPatterns(limit: number): LearningPattern[] {
    return Array.from(this.globalPatterns.values())
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, limit);
  }

  private getLearningStats(): any {
    const allPatterns = Array.from(this.globalPatterns.values());
    const totalFrequency = allPatterns.reduce((sum, p) => sum + p.frequency, 0);
    
    return {
      totalPatternOccurrences: totalFrequency,
      averagePatternFrequency: totalFrequency / Math.max(1, allPatterns.length),
      mostRecentPattern: allPatterns.length > 0 ? allPatterns[0].lastSeen : null,
      patternDistribution: this.getPatternDistribution(),
    };
  }

  private getPatternDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {};
    
    this.globalPatterns.forEach((pattern: LearningPattern, key: string) => {
      distribution[key] = pattern.frequency;
    });
    
    return distribution;
  }
}