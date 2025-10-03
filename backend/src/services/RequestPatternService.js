import NodeCache from 'node-cache';
import moment from 'moment';

/**
 * Request Pattern Analysis Service for detecting burst patterns and frequency anomalies
 */
export class RequestPatternService {
  constructor() {
    this.cache = new NodeCache({ stdTTL: 3600 }); // 1 hour cache
    this.requestHistory = new Map(); // In-memory storage for request patterns
    this.burstThreshold = 10; // requests per minute for burst detection
    this.frequencyThreshold = 100; // requests per hour for frequency detection
    this.cleanupInterval = 300000; // 5 minutes cleanup interval
    
    // Start cleanup timer
    setInterval(() => this.cleanupOldData(), this.cleanupInterval);
  }

  /**
   * Record a request and analyze patterns
   */
  recordRequest(req, responseTime = 0) {
    const ip = this.getClientIP(req);
    const userAgent = req.get('User-Agent') || '';
    const endpoint = req.path;
    const method = req.method;
    const timestamp = Date.now();
    
    // Get or create request history for this IP
    if (!this.requestHistory.has(ip)) {
      this.requestHistory.set(ip, {
        requests: [],
        userAgents: new Set(),
        endpoints: new Set(),
        methods: new Set(),
        firstSeen: timestamp,
        lastSeen: timestamp
      });
    }
    
    const history = this.requestHistory.get(ip);
    
    // Record the request
    const requestRecord = {
      timestamp,
      endpoint,
      method,
      userAgent,
      responseTime,
      headers: this.extractRelevantHeaders(req)
    };
    
    history.requests.push(requestRecord);
    history.userAgents.add(userAgent);
    history.endpoints.add(endpoint);
    history.methods.add(method);
    history.lastSeen = timestamp;
    
    // Keep only last 1000 requests per IP
    if (history.requests.length > 1000) {
      history.requests = history.requests.slice(-1000);
    }
    
    return this.analyzePatterns(ip, history);
  }

  /**
   * Analyze request patterns for anomalies
   */
  analyzePatterns(ip, history) {
    const now = Date.now();
    const windowSizes = [60000, 300000, 900000, 3600000]; // 1min, 5min, 15min, 1hour
    const patterns = {};
    
    // Analyze different time windows
    windowSizes.forEach(windowSize => {
      const windowStart = now - windowSize;
      const windowRequests = history.requests.filter(req => req.timestamp >= windowStart);
      
      patterns[windowSize] = this.analyzeWindow(windowRequests, windowSize);
    });
    
    // Calculate overall pattern analysis
    const analysis = {
      ip,
      requestCount: history.requests.length,
      burstCount: this.detectBursts(history.requests),
      avgInterval: this.calculateAverageInterval(history.requests),
      intervalVariance: this.calculateIntervalVariance(history.requests),
      userAgents: Array.from(history.userAgents),
      endpoints: Array.from(history.endpoints),
      methods: Array.from(history.methods),
      patterns,
      sessionDuration: history.lastSeen - history.firstSeen,
      timestamp: now,
      windowStart: history.firstSeen
    };
    
    return analysis;
  }

  /**
   * Analyze requests within a specific time window
   */
  analyzeWindow(requests, windowSize) {
    if (requests.length === 0) {
      return {
        requestCount: 0,
        requestRate: 0,
        burstCount: 0,
        avgResponseTime: 0,
        uniqueEndpoints: 0,
        uniqueUserAgents: 0,
        suspiciousPatterns: []
      };
    }
    
    const requestRate = (requests.length / windowSize) * 1000; // requests per second
    const burstCount = this.detectBurstsInWindow(requests, windowSize);
    const avgResponseTime = requests.reduce((sum, req) => sum + req.responseTime, 0) / requests.length;
    const uniqueEndpoints = new Set(requests.map(req => req.endpoint)).size;
    const uniqueUserAgents = new Set(requests.map(req => req.userAgent)).size;
    const suspiciousPatterns = this.detectSuspiciousPatterns(requests);
    
    return {
      requestCount: requests.length,
      requestRate,
      burstCount,
      avgResponseTime,
      uniqueEndpoints,
      uniqueUserAgents,
      suspiciousPatterns
    };
  }

  /**
   * Detect burst patterns in request history
   */
  detectBursts(requests) {
    if (requests.length < 2) return 0;
    
    let burstCount = 0;
    const burstWindow = 60000; // 1 minute
    const burstThreshold = 10; // 10 requests per minute
    
    // Sort requests by timestamp
    const sortedRequests = requests.sort((a, b) => a.timestamp - b.timestamp);
    
    for (let i = 0; i < sortedRequests.length - 1; i++) {
      const windowStart = sortedRequests[i].timestamp;
      const windowEnd = windowStart + burstWindow;
      
      const windowRequests = sortedRequests.filter(req => 
        req.timestamp >= windowStart && req.timestamp <= windowEnd
      );
      
      if (windowRequests.length >= burstThreshold) {
        burstCount++;
        i += windowRequests.length - 1; // Skip ahead to avoid overlapping bursts
      }
    }
    
    return burstCount;
  }

  /**
   * Detect bursts within a specific window
   */
  detectBurstsInWindow(requests, windowSize) {
    if (requests.length < 2) return 0;
    
    const sortedRequests = requests.sort((a, b) => a.timestamp - b.timestamp);
    const subWindowSize = Math.min(60000, windowSize / 10); // 1 minute or 10% of window
    let burstCount = 0;
    
    for (let i = 0; i < sortedRequests.length; i += Math.floor(subWindowSize / 1000)) {
      const windowStart = sortedRequests[i].timestamp;
      const windowEnd = windowStart + subWindowSize;
      
      const subWindowRequests = sortedRequests.filter(req => 
        req.timestamp >= windowStart && req.timestamp <= windowEnd
      );
      
      if (subWindowRequests.length >= this.burstThreshold) {
        burstCount++;
      }
    }
    
    return burstCount;
  }

  /**
   * Calculate average interval between requests
   */
  calculateAverageInterval(requests) {
    if (requests.length < 2) return 0;
    
    const sortedRequests = requests.sort((a, b) => a.timestamp - b.timestamp);
    const intervals = [];
    
    for (let i = 1; i < sortedRequests.length; i++) {
      intervals.push(sortedRequests[i].timestamp - sortedRequests[i - 1].timestamp);
    }
    
    return intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
  }

  /**
   * Calculate variance in request intervals
   */
  calculateIntervalVariance(requests) {
    if (requests.length < 2) return 0;
    
    const avgInterval = this.calculateAverageInterval(requests);
    const sortedRequests = requests.sort((a, b) => a.timestamp - b.timestamp);
    const intervals = [];
    
    for (let i = 1; i < sortedRequests.length; i++) {
      intervals.push(sortedRequests[i].timestamp - sortedRequests[i - 1].timestamp);
    }
    
    const variance = intervals.reduce((sum, interval) => {
      return sum + Math.pow(interval - avgInterval, 2);
    }, 0) / intervals.length;
    
    return Math.sqrt(variance); // Standard deviation
  }

  /**
   * Detect suspicious patterns in requests
   */
  detectSuspiciousPatterns(requests) {
    const patterns = [];
    
    // Check for too many requests to same endpoint
    const endpointCounts = {};
    requests.forEach(req => {
      endpointCounts[req.endpoint] = (endpointCounts[req.endpoint] || 0) + 1;
    });
    
    Object.entries(endpointCounts).forEach(([endpoint, count]) => {
      if (count > requests.length * 0.8) { // 80% of requests to same endpoint
        patterns.push({
          type: 'endpoint_concentration',
          severity: 'medium',
          description: `High concentration on endpoint: ${endpoint}`,
          count
        });
      }
    });
    
    // Check for user agent rotation
    const userAgentCounts = {};
    requests.forEach(req => {
      userAgentCounts[req.userAgent] = (userAgentCounts[req.userAgent] || 0) + 1;
    });
    
    if (Object.keys(userAgentCounts).length > 3) {
      patterns.push({
        type: 'user_agent_rotation',
        severity: 'high',
        description: 'Multiple user agents detected',
        count: Object.keys(userAgentCounts).length
      });
    }
    
    // Check for consistent timing (robotic)
    if (requests.length > 10) {
      const intervals = [];
      const sortedRequests = requests.sort((a, b) => a.timestamp - b.timestamp);
      
      for (let i = 1; i < sortedRequests.length; i++) {
        intervals.push(sortedRequests[i].timestamp - sortedRequests[i - 1].timestamp);
      }
      
      const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
      const consistentIntervals = intervals.filter(interval => 
        Math.abs(interval - avgInterval) < avgInterval * 0.1
      );
      
      if (consistentIntervals.length > intervals.length * 0.8) {
        patterns.push({
          type: 'consistent_timing',
          severity: 'high',
          description: 'Robotic timing patterns detected',
          consistency: consistentIntervals.length / intervals.length
        });
      }
    }
    
    return patterns;
  }

  /**
   * Extract relevant headers for analysis
   */
  extractRelevantHeaders(req) {
    return {
      'user-agent': req.get('User-Agent'),
      'accept': req.get('Accept'),
      'accept-language': req.get('Accept-Language'),
      'accept-encoding': req.get('Accept-Encoding'),
      'referer': req.get('Referer'),
      'x-forwarded-for': req.get('X-Forwarded-For'),
      'x-real-ip': req.get('X-Real-IP')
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
   * Clean up old data to prevent memory leaks
   */
  cleanupOldData() {
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    for (const [ip, history] of this.requestHistory.entries()) {
      // Remove old requests
      history.requests = history.requests.filter(req => now - req.timestamp < maxAge);
      
      // Remove IP if no recent activity
      if (now - history.lastSeen > maxAge) {
        this.requestHistory.delete(ip);
      }
    }
  }

  /**
   * Get pattern analysis for a specific IP
   */
  getPatternAnalysis(ip) {
    const history = this.requestHistory.get(ip);
    if (!history) {
      return {
        ip,
        requestCount: 0,
        burstCount: 0,
        avgInterval: 0,
        intervalVariance: 0,
        userAgents: [],
        endpoints: [],
        methods: [],
        patterns: {},
        sessionDuration: 0,
        timestamp: Date.now(),
        windowStart: Date.now()
      };
    }
    
    return this.analyzePatterns(ip, history);
  }

  /**
   * Get statistics
   */
  getStats() {
    const totalIPs = this.requestHistory.size;
    const totalRequests = Array.from(this.requestHistory.values())
      .reduce((sum, history) => sum + history.requests.length, 0);
    
    return {
      totalIPs,
      totalRequests,
      cacheSize: this.cache.keys().length,
      memoryUsage: process.memoryUsage(),
      activeSessions: Array.from(this.requestHistory.values())
        .filter(history => Date.now() - history.lastSeen < 3600000).length // Active in last hour
    };
  }
}
