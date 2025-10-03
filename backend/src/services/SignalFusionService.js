import { IPReputationSignal, TLSFingerprintSignal, RequestPatternSignal, LatencySignal, AggregatedSignal } from '../models/SignalData.js';
import NodeCache from 'node-cache';

/**
 * Signal Fusion Service for multi-source aggregation and decision making
 */
export class SignalFusionService {
  constructor() {
    this.cache = new NodeCache({ stdTTL: 600 }); // 10 minutes cache
    this.decisionHistory = new Map(); // Track decision history for learning
    this.weights = {
      ipReputation: 0.3,
      tlsFingerprint: 0.2,
      requestPattern: 0.3,
      latency: 0.2
    };
    this.thresholds = {
      block: 70,
      challenge: 40,
      allow: 20
    };
  }

  /**
   * Fuse multiple signals into a single decision
   */
  fuseSignals(ipReputationData, tlsFingerprintData, requestPatternData, latencyData, behavioralData = null) {
    try {
      // Create signal objects
      const ipReputationSignal = new IPReputationSignal(ipReputationData);
      const tlsFingerprintSignal = new TLSFingerprintSignal(tlsFingerprintData);
      const requestPatternSignal = new RequestPatternSignal(requestPatternData);
      const latencySignal = new LatencySignal(latencyData);

      // Create aggregated signal
      const aggregatedSignal = new AggregatedSignal(
        ipReputationSignal,
        tlsFingerprintSignal,
        requestPatternSignal,
        latencySignal
      );

      // Enhance with behavioral data if available
      if (behavioralData) {
        aggregatedSignal.behavioralData = behavioralData;
        aggregatedSignal.overallRiskScore = this.calculateEnhancedRiskScore(aggregatedSignal, behavioralData);
      }

      // Generate decision
      const decision = this.generateDecision(aggregatedSignal);

      // Store decision for learning
      this.storeDecision(aggregatedSignal, decision);

      return {
        signal: aggregatedSignal,
        decision,
        confidence: aggregatedSignal.confidence,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Signal fusion error:', error);
      return this.getDefaultDecision();
    }
  }

  /**
   * Calculate enhanced risk score with behavioral data
   */
  calculateEnhancedRiskScore(aggregatedSignal, behavioralData) {
    const baseRiskScore = aggregatedSignal.overallRiskScore;
    
    // Behavioral enhancement factors
    let behavioralEnhancement = 0;
    
    // Mouse movement analysis
    if (behavioralData.mouseData && behavioralData.mouseData.length > 0) {
      const avgVelocity = behavioralData.mouseData.reduce((sum, point) => sum + point.velocity, 0) / behavioralData.mouseData.length;
      const velocityVariance = behavioralData.mouseData.reduce((sum, point) => sum + Math.pow(point.velocity - avgVelocity, 2), 0) / behavioralData.mouseData.length;
      
      // Robotic movement patterns increase risk
      if (velocityVariance < 50) behavioralEnhancement += 15;
      if (avgVelocity > 1000) behavioralEnhancement += 10;
    }
    
    // Typing pattern analysis
    if (behavioralData.typingData && behavioralData.typingData.length > 0) {
      const intervals = behavioralData.typingData.slice(1).map((key, i) => key.timestamp - behavioralData.typingData[i].timestamp);
      const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
      
      // Too consistent typing patterns increase risk
      if (avgInterval > 0 && avgInterval < 50) behavioralEnhancement += 20;
    }
    
    // Session behavior
    if (behavioralData.sessionDuration < 5000) behavioralEnhancement += 10; // Very short sessions
    if (behavioralData.clickCount === 0 && behavioralData.scrollEvents === 0) behavioralEnhancement += 15; // No interactions
    
    return Math.min(100, baseRiskScore + behavioralEnhancement);
  }

  /**
   * Generate decision based on aggregated signal
   */
  generateDecision(aggregatedSignal) {
    const riskScore = aggregatedSignal.overallRiskScore;
    const confidence = aggregatedSignal.confidence;
    
    // Adjust thresholds based on confidence
    const adjustedThresholds = this.adjustThresholdsByConfidence(confidence);
    
    let action, reason, severity;
    
    if (riskScore >= adjustedThresholds.block) {
      action = 'BLOCK';
      reason = this.generateBlockReason(aggregatedSignal);
      severity = 'high';
    } else if (riskScore >= adjustedThresholds.challenge) {
      action = 'CHALLENGE';
      reason = this.generateChallengeReason(aggregatedSignal);
      severity = 'medium';
    } else {
      action = 'ALLOW';
      reason = 'Low risk signals detected';
      severity = 'low';
    }
    
    return {
      action,
      reason,
      severity,
      riskScore,
      confidence,
      timestamp: Date.now(),
      details: this.generateDecisionDetails(aggregatedSignal)
    };
  }

  /**
   * Adjust thresholds based on confidence level
   */
  adjustThresholdsByConfidence(confidence) {
    const confidenceFactor = Math.max(0.5, confidence);
    
    return {
      block: this.thresholds.block * confidenceFactor,
      challenge: this.thresholds.challenge * confidenceFactor,
      allow: this.thresholds.allow * confidenceFactor
    };
  }

  /**
   * Generate block reason
   */
  generateBlockReason(aggregatedSignal) {
    const reasons = [];
    
    if (aggregatedSignal.ipReputation?.getAnomalyScore() > 60) {
      reasons.push('High IP reputation risk');
    }
    
    if (aggregatedSignal.requestPattern?.getBurstScore() > 60) {
      reasons.push('Suspicious request patterns');
    }
    
    if (aggregatedSignal.tlsFingerprint?.getUniquenessScore() > 80) {
      reasons.push('Unusual TLS fingerprint');
    }
    
    if (aggregatedSignal.latency?.getAnomalyScore() > 60) {
      reasons.push('Network anomalies detected');
    }
    
    return reasons.length > 0 ? reasons.join(', ') : 'Multiple high-risk indicators';
  }

  /**
   * Generate challenge reason
   */
  generateChallengeReason(aggregatedSignal) {
    const reasons = [];
    
    if (aggregatedSignal.ipReputation?.getAnomalyScore() > 30) {
      reasons.push('IP reputation concerns');
    }
    
    if (aggregatedSignal.requestPattern?.getBurstScore() > 30) {
      reasons.push('Unusual request patterns');
    }
    
    if (aggregatedSignal.tlsFingerprint?.getUniquenessScore() > 60) {
      reasons.push('Uncommon TLS fingerprint');
    }
    
    return reasons.length > 0 ? reasons.join(', ') : 'Moderate risk indicators';
  }

  /**
   * Generate detailed decision breakdown
   */
  generateDecisionDetails(aggregatedSignal) {
    return {
      ipReputation: {
        score: aggregatedSignal.ipReputation?.getAnomalyScore() || 0,
        details: aggregatedSignal.ipReputation?.anomalies || []
      },
      tlsFingerprint: {
        score: aggregatedSignal.tlsFingerprint?.getUniquenessScore() || 0,
        details: aggregatedSignal.tlsFingerprint?.automationIndicators || []
      },
      requestPattern: {
        score: aggregatedSignal.requestPattern?.getBurstScore() || 0,
        details: aggregatedSignal.requestPattern?.patterns || {}
      },
      latency: {
        score: aggregatedSignal.latency?.getAnomalyScore() || 0,
        details: aggregatedSignal.latency?.anomalies || []
      }
    };
  }

  /**
   * Store decision for learning and analytics
   */
  storeDecision(aggregatedSignal, decision) {
    const ip = aggregatedSignal.ipReputation?.ip || 'unknown';
    const timestamp = Date.now();
    
    if (!this.decisionHistory.has(ip)) {
      this.decisionHistory.set(ip, []);
    }
    
    const history = this.decisionHistory.get(ip);
    history.push({
      timestamp,
      decision,
      riskScore: aggregatedSignal.overallRiskScore,
      confidence: aggregatedSignal.confidence
    });
    
    // Keep only last 100 decisions per IP
    if (history.length > 100) {
      history.splice(0, history.length - 100);
    }
  }

  /**
   * Learn from feedback (correct/incorrect decisions)
   */
  learnFromFeedback(ip, decision, wasCorrect, feedback) {
    if (!this.decisionHistory.has(ip)) return;
    
    const history = this.decisionHistory.get(ip);
    const recentDecision = history[history.length - 1];
    
    if (recentDecision && recentDecision.timestamp > Date.now() - 300000) { // Last 5 minutes
      recentDecision.feedback = {
        wasCorrect,
        feedback,
        timestamp: Date.now()
      };
      
      // Adjust weights based on feedback
      this.adjustWeights(recentDecision, wasCorrect);
    }
  }

  /**
   * Adjust signal weights based on feedback
   */
  adjustWeights(decision, wasCorrect) {
    const adjustmentFactor = wasCorrect ? 0.01 : -0.01; // Small adjustments
    
    // This is a simplified learning mechanism
    // In production, you'd want more sophisticated ML-based weight adjustment
    
    if (decision.details.ipReputation.score > 50) {
      this.weights.ipReputation += adjustmentFactor;
    }
    
    if (decision.details.tlsFingerprint.score > 50) {
      this.weights.tlsFingerprint += adjustmentFactor;
    }
    
    if (decision.details.requestPattern.score > 50) {
      this.weights.requestPattern += adjustmentFactor;
    }
    
    if (decision.details.latency.score > 50) {
      this.weights.latency += adjustmentFactor;
    }
    
    // Normalize weights
    const totalWeight = Object.values(this.weights).reduce((sum, weight) => sum + weight, 0);
    Object.keys(this.weights).forEach(key => {
      this.weights[key] = this.weights[key] / totalWeight;
    });
  }

  /**
   * Get decision history for an IP
   */
  getDecisionHistory(ip) {
    return this.decisionHistory.get(ip) || [];
  }

  /**
   * Get system statistics
   */
  getStats() {
    const totalDecisions = Array.from(this.decisionHistory.values())
      .reduce((sum, history) => sum + history.length, 0);
    
    const recentDecisions = Array.from(this.decisionHistory.values())
      .flat()
      .filter(decision => Date.now() - decision.timestamp < 3600000); // Last hour
    
    const decisionCounts = recentDecisions.reduce((counts, decision) => {
      counts[decision.decision.action] = (counts[decision.decision.action] || 0) + 1;
      return counts;
    }, {});
    
    const avgRiskScore = recentDecisions.length > 0 
      ? recentDecisions.reduce((sum, decision) => sum + decision.riskScore, 0) / recentDecisions.length 
      : 0;
    
    const avgConfidence = recentDecisions.length > 0 
      ? recentDecisions.reduce((sum, decision) => sum + decision.confidence, 0) / recentDecisions.length 
      : 0;
    
    return {
      totalDecisions,
      recentDecisions: recentDecisions.length,
      decisionCounts,
      avgRiskScore,
      avgConfidence,
      weights: this.weights,
      thresholds: this.thresholds,
      cacheSize: this.cache.keys().length,
      uniqueIPs: this.decisionHistory.size
    };
  }

  /**
   * Get default decision for errors
   */
  getDefaultDecision() {
    return {
      signal: null,
      decision: {
        action: 'CHALLENGE',
        reason: 'Insufficient data for analysis',
        severity: 'medium',
        riskScore: 50,
        confidence: 0.1,
        timestamp: Date.now(),
        details: {}
      },
      confidence: 0.1,
      timestamp: Date.now()
    };
  }

  /**
   * Update system thresholds
   */
  updateThresholds(newThresholds) {
    this.thresholds = { ...this.thresholds, ...newThresholds };
  }

  /**
   * Update signal weights
   */
  updateWeights(newWeights) {
    this.weights = { ...this.weights, ...newWeights };
  }
}
