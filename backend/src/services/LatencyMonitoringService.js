import NodeCache from 'node-cache';
import { performance } from 'perf_hooks';

/**
 * Latency and Jitter Monitoring Service for detecting network anomalies
 */
export class LatencyMonitoringService {
  constructor() {
    this.cache = new NodeCache({ stdTTL: 1800 }); // 30 minutes cache
    this.latencyHistory = new Map(); // In-memory storage for latency data
    this.cleanupInterval = 300000; // 5 minutes cleanup interval
    
    // Start cleanup timer
    setInterval(() => this.cleanupOldData(), this.cleanupInterval);
  }

  /**
   * Record latency measurement for a request
   */
  recordLatency(req, responseTime, additionalMetrics = {}) {
    const ip = this.getClientIP(req);
    const timestamp = Date.now();
    
    // Get or create latency history for this IP
    if (!this.latencyHistory.has(ip)) {
      this.latencyHistory.set(ip, {
        measurements: [],
        firstSeen: timestamp,
        lastSeen: timestamp,
        totalRequests: 0
      });
    }
    
    const history = this.latencyHistory.get(ip);
    
    // Record the measurement
    const measurement = {
      timestamp,
      responseTime,
      ...additionalMetrics,
      headers: this.extractNetworkHeaders(req)
    };
    
    history.measurements.push(measurement);
    history.lastSeen = timestamp;
    history.totalRequests++;
    
    // Keep only last 1000 measurements per IP
    if (history.measurements.length > 1000) {
      history.measurements = history.measurements.slice(-1000);
    }
    
    return this.analyzeLatency(ip, history);
  }

  /**
   * Analyze latency patterns for anomalies
   */
  analyzeLatency(ip, history) {
    const now = Date.now();
    const windowSizes = [60000, 300000, 900000]; // 1min, 5min, 15min
    const analysis = {
      ip,
      avgLatency: this.calculateAverageLatency(history.measurements),
      jitter: this.calculateJitter(history.measurements),
      packetLoss: this.calculatePacketLoss(history.measurements),
      rttVariance: this.calculateRTTVariance(history.measurements),
      latencyTrend: this.calculateLatencyTrend(history.measurements),
      anomalies: this.detectLatencyAnomalies(history.measurements),
      sessionDuration: history.lastSeen - history.firstSeen,
      totalRequests: history.totalRequests,
      timestamp: now
    };
    
    // Analyze different time windows
    windowSizes.forEach(windowSize => {
      const windowStart = now - windowSize;
      const windowMeasurements = history.measurements.filter(m => m.timestamp >= windowStart);
      
      if (windowMeasurements.length > 0) {
        analysis[`window_${windowSize}`] = {
          avgLatency: this.calculateAverageLatency(windowMeasurements),
          jitter: this.calculateJitter(windowMeasurements),
          packetLoss: this.calculatePacketLoss(windowMeasurements),
          measurementCount: windowMeasurements.length
        };
      }
    });
    
    return analysis;
  }

  /**
   * Calculate average latency
   */
  calculateAverageLatency(measurements) {
    if (measurements.length === 0) return 0;
    
    const totalLatency = measurements.reduce((sum, m) => sum + m.responseTime, 0);
    return totalLatency / measurements.length;
  }

  /**
   * Calculate jitter (standard deviation of latency)
   */
  calculateJitter(measurements) {
    if (measurements.length < 2) return 0;
    
    const avgLatency = this.calculateAverageLatency(measurements);
    const variance = measurements.reduce((sum, m) => {
      return sum + Math.pow(m.responseTime - avgLatency, 2);
    }, 0) / measurements.length;
    
    return Math.sqrt(variance);
  }

  /**
   * Calculate packet loss (simulated based on response patterns)
   */
  calculatePacketLoss(measurements) {
    if (measurements.length === 0) return 0;
    
    // Simulate packet loss based on response time patterns
    // In real implementation, this would come from actual network monitoring
    const timeouts = measurements.filter(m => m.responseTime > 30000).length; // 30s timeout
    const errors = measurements.filter(m => m.error).length;
    
    return (timeouts + errors) / measurements.length;
  }

  /**
   * Calculate RTT variance
   */
  calculateRTTVariance(measurements) {
    if (measurements.length < 2) return 0;
    
    const rtts = measurements.map(m => m.responseTime);
    const avgRTT = rtts.reduce((sum, rtt) => sum + rtt, 0) / rtts.length;
    
    const variance = rtts.reduce((sum, rtt) => {
      return sum + Math.pow(rtt - avgRTT, 2);
    }, 0) / rtts.length;
    
    return variance;
  }

  /**
   * Calculate latency trend
   */
  calculateLatencyTrend(measurements) {
    if (measurements.length < 10) return 'insufficient_data';
    
    // Sort by timestamp and take recent measurements
    const sortedMeasurements = measurements
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-20); // Last 20 measurements
    
    const firstHalf = sortedMeasurements.slice(0, 10);
    const secondHalf = sortedMeasurements.slice(10);
    
    const firstHalfAvg = this.calculateAverageLatency(firstHalf);
    const secondHalfAvg = this.calculateAverageLatency(secondHalf);
    
    const change = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;
    
    if (change > 20) return 'increasing';
    if (change < -20) return 'decreasing';
    return 'stable';
  }

  /**
   * Detect latency anomalies
   */
  detectLatencyAnomalies(measurements) {
    const anomalies = [];
    
    if (measurements.length === 0) return anomalies;
    
    const avgLatency = this.calculateAverageLatency(measurements);
    const jitter = this.calculateJitter(measurements);
    
    // Unusually low latency (might indicate local/bot traffic)
    if (avgLatency < 10) {
      anomalies.push({
        type: 'unusually_low_latency',
        severity: 'medium',
        description: 'Latency is unusually low, might indicate local or automated traffic',
        value: avgLatency,
        threshold: 10
      });
    }
    
    // High jitter (network instability or automation)
    if (jitter > 100) {
      anomalies.push({
        type: 'high_jitter',
        severity: 'medium',
        description: 'High latency jitter detected, indicating network instability',
        value: jitter,
        threshold: 100
      });
    }
    
    // Very consistent latency (robotic patterns)
    if (jitter < 5 && measurements.length > 10) {
      anomalies.push({
        type: 'robotic_consistency',
        severity: 'high',
        description: 'Extremely consistent latency patterns, possible automation',
        value: jitter,
        threshold: 5
      });
    }
    
    // High packet loss
    const packetLoss = this.calculatePacketLoss(measurements);
    if (packetLoss > 0.05) {
      anomalies.push({
        type: 'high_packet_loss',
        severity: 'high',
        description: 'High packet loss detected',
        value: packetLoss,
        threshold: 0.05
      });
    }
    
    // Latency spikes
    const spikes = measurements.filter(m => m.responseTime > avgLatency * 3).length;
    if (spikes > measurements.length * 0.1) {
      anomalies.push({
        type: 'frequent_latency_spikes',
        severity: 'medium',
        description: 'Frequent latency spikes detected',
        value: spikes,
        threshold: measurements.length * 0.1
      });
    }
    
    return anomalies;
  }

  /**
   * Extract network-related headers
   */
  extractNetworkHeaders(req) {
    return {
      'x-forwarded-for': req.get('X-Forwarded-For'),
      'x-real-ip': req.get('X-Real-IP'),
      'x-forwarded-proto': req.get('X-Forwarded-Proto'),
      'cf-connecting-ip': req.get('CF-Connecting-IP'),
      'cf-ray': req.get('CF-Ray'),
      'x-cloud-trace-context': req.get('X-Cloud-Trace-Context')
    };
  }

  /**
   * Get client IP address
   */
  getClientIP(req) {
    return req.get('X-Forwarded-For') || 
           req.get('X-Real-IP') || 
           req.connection.remoteAddress || 
           req.socket.remoteAddress ||
           (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
           req.ip ||
           '127.0.0.1';
  }

  /**
   * Simulate network latency measurement
   */
  simulateLatencyMeasurement(req) {
    const startTime = performance.now();
    
    // Simulate some processing time
    const processingTime = Math.random() * 50 + 10; // 10-60ms
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const endTime = performance.now();
        const responseTime = endTime - startTime;
        
        resolve({
          responseTime,
          processingTime,
          timestamp: Date.now()
        });
      }, processingTime);
    });
  }

  /**
   * Get latency analysis for a specific IP
   */
  getLatencyAnalysis(ip) {
    const history = this.latencyHistory.get(ip);
    if (!history) {
      return {
        ip,
        avgLatency: 0,
        jitter: 0,
        packetLoss: 0,
        rttVariance: 0,
        latencyTrend: 'no_data',
        anomalies: [],
        sessionDuration: 0,
        totalRequests: 0,
        timestamp: Date.now()
      };
    }
    
    return this.analyzeLatency(ip, history);
  }

  /**
   * Clean up old data to prevent memory leaks
   */
  cleanupOldData() {
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    for (const [ip, history] of this.latencyHistory.entries()) {
      // Remove old measurements
      history.measurements = history.measurements.filter(m => now - m.timestamp < maxAge);
      
      // Remove IP if no recent activity
      if (now - history.lastSeen > maxAge) {
        this.latencyHistory.delete(ip);
      }
    }
  }

  /**
   * Get statistics
   */
  getStats() {
    const totalIPs = this.latencyHistory.size;
    const totalMeasurements = Array.from(this.latencyHistory.values())
      .reduce((sum, history) => sum + history.measurements.length, 0);
    
    const avgLatencies = Array.from(this.latencyHistory.values())
      .map(history => this.calculateAverageLatency(history.measurements))
      .filter(latency => latency > 0);
    
    const overallAvgLatency = avgLatencies.length > 0 
      ? avgLatencies.reduce((sum, latency) => sum + latency, 0) / avgLatencies.length 
      : 0;
    
    return {
      totalIPs,
      totalMeasurements,
      overallAvgLatency,
      cacheSize: this.cache.keys().length,
      memoryUsage: process.memoryUsage(),
      activeSessions: Array.from(this.latencyHistory.values())
        .filter(history => Date.now() - history.lastSeen < 3600000).length // Active in last hour
    };
  }
}
