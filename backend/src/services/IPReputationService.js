import axios from 'axios';
import geoip from 'geoip-lite';
import NodeCache from 'node-cache';

/**
 * IP Reputation and Geolocation Anomaly Detection Service
 */
export class IPReputationService {
  constructor() {
    this.cache = new NodeCache({ stdTTL: 3600 }); // 1 hour cache
    this.knownGoodIPs = new Set();
    this.knownBadIPs = new Set();
    this.geoAnomalyThreshold = 0.7; // 70% confidence threshold
  }

  /**
   * Analyze IP reputation and geolocation
   */
  async analyzeIP(ip, userAgent = '', sessionData = {}) {
    try {
      // Check cache first
      const cacheKey = `ip_${ip}`;
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return this.enhanceWithSessionData(cached, sessionData);
      }

      // Get geolocation data
      const geoData = this.getGeolocationData(ip);
      
      // Get reputation data
      const reputationData = await this.getReputationData(ip);
      
      // Detect anomalies
      const anomalies = this.detectAnomalies(ip, geoData, reputationData, userAgent, sessionData);
      
      // Create signal
      const signal = {
        ip,
        reputation: reputationData.reputation,
        riskScore: reputationData.riskScore,
        country: geoData.country,
        region: geoData.region,
        city: geoData.city,
        isp: geoData.isp,
        organization: geoData.organization,
        proxy: reputationData.proxy,
        vpn: reputationData.vpn,
        tor: reputationData.tor,
        anomalies,
        timestamp: Date.now()
      };

      // Cache the result
      this.cache.set(cacheKey, signal);
      
      return signal;
    } catch (error) {
      console.error('IP analysis error:', error);
      return this.getDefaultSignal(ip);
    }
  }

  /**
   * Get geolocation data using geoip-lite
   */
  getGeolocationData(ip) {
    const geo = geoip.lookup(ip);
    
    if (!geo) {
      return {
        country: 'unknown',
        region: 'unknown',
        city: 'unknown',
        isp: 'unknown',
        organization: 'unknown',
        latitude: null,
        longitude: null
      };
    }

    return {
      country: geo.country || 'unknown',
      region: geo.region || 'unknown',
      city: geo.city || 'unknown',
      isp: 'unknown', // geoip-lite doesn't provide ISP
      organization: 'unknown',
      latitude: geo.ll ? geo.ll[0] : null,
      longitude: geo.ll ? geo.ll[1] : null
    };
  }

  /**
   * Get IP reputation data (simulated for demo)
   */
  async getReputationData(ip) {
    // In a real implementation, this would call external APIs like:
    // - VirusTotal
    // - AbuseIPDB
    // - IPQualityScore
    // - Shodan
    
    // Simulate reputation check
    const isPrivate = this.isPrivateIP(ip);
    const isLocalhost = ip === '127.0.0.1' || ip === '::1';
    
    if (isLocalhost) {
      return {
        reputation: 'clean',
        riskScore: 0,
        proxy: false,
        vpn: false,
        tor: false
      };
    }

    // Simulate some suspicious IPs for demo
    const suspiciousIPs = ['192.168.1.100', '10.0.0.50'];
    const maliciousIPs = ['192.168.1.200', '10.0.0.100'];
    
    if (maliciousIPs.includes(ip)) {
      return {
        reputation: 'malicious',
        riskScore: 85,
        proxy: true,
        vpn: false,
        tor: false
      };
    }
    
    if (suspiciousIPs.includes(ip)) {
      return {
        reputation: 'suspicious',
        riskScore: 45,
        proxy: false,
        vpn: true,
        tor: false
      };
    }

    // Default clean reputation
    return {
      reputation: 'clean',
      riskScore: Math.random() * 20, // 0-20 for clean IPs
      proxy: Math.random() < 0.05, // 5% chance of proxy
      vpn: Math.random() < 0.03, // 3% chance of VPN
      tor: Math.random() < 0.01 // 1% chance of Tor
    };
  }

  /**
   * Detect geolocation and behavioral anomalies
   */
  detectAnomalies(ip, geoData, reputationData, userAgent, sessionData) {
    const anomalies = [];

    // VPN/Proxy detection
    if (reputationData.vpn) {
      anomalies.push({
        type: 'vpn_detected',
        severity: 'medium',
        description: 'VPN usage detected',
        confidence: 0.8
      });
    }

    if (reputationData.proxy) {
      anomalies.push({
        type: 'proxy_detected',
        severity: 'high',
        description: 'Proxy server detected',
        confidence: 0.9
      });
    }

    if (reputationData.tor) {
      anomalies.push({
        type: 'tor_detected',
        severity: 'high',
        description: 'Tor network detected',
        confidence: 0.95
      });
    }

    // Geolocation anomalies
    if (sessionData.previousCountry && sessionData.previousCountry !== geoData.country) {
      anomalies.push({
        type: 'country_change',
        severity: 'medium',
        description: `Country changed from ${sessionData.previousCountry} to ${geoData.country}`,
        confidence: 0.7
      });
    }

    // High-risk countries (simulated)
    const highRiskCountries = ['XX', 'ZZ']; // Placeholder countries
    if (highRiskCountries.includes(geoData.country)) {
      anomalies.push({
        type: 'high_risk_country',
        severity: 'medium',
        description: 'Connection from high-risk country',
        confidence: 0.6
      });
    }

    // User agent anomalies
    if (userAgent && this.isSuspiciousUserAgent(userAgent)) {
      anomalies.push({
        type: 'suspicious_user_agent',
        severity: 'low',
        description: 'Suspicious user agent detected',
        confidence: 0.5
      });
    }

    return anomalies;
  }

  /**
   * Check if IP is private
   */
  isPrivateIP(ip) {
    const privateRanges = [
      /^10\./,
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
      /^192\.168\./,
      /^127\./,
      /^::1$/,
      /^fc00:/,
      /^fe80:/
    ];
    
    return privateRanges.some(range => range.test(ip));
  }

  /**
   * Check for suspicious user agents
   */
  isSuspiciousUserAgent(userAgent) {
    const suspiciousPatterns = [
      /bot/i,
      /crawler/i,
      /spider/i,
      /scraper/i,
      /curl/i,
      /wget/i,
      /python/i,
      /java/i,
      /^$/ // Empty user agent
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(userAgent));
  }

  /**
   * Enhance signal with session data
   */
  enhanceWithSessionData(signal, sessionData) {
    return {
      ...signal,
      sessionEnhancements: {
        previousVisits: sessionData.visitCount || 0,
        timeOnSite: sessionData.timeOnSite || 0,
        pageViews: sessionData.pageViews || 0,
        referrer: sessionData.referrer || null
      }
    };
  }

  /**
   * Get default signal for errors
   */
  getDefaultSignal(ip) {
    return {
      ip,
      reputation: 'unknown',
      riskScore: 50, // Medium risk when unknown
      country: 'unknown',
      region: 'unknown',
      city: 'unknown',
      isp: 'unknown',
      organization: 'unknown',
      proxy: false,
      vpn: false,
      tor: false,
      anomalies: [],
      timestamp: Date.now()
    };
  }

  /**
   * Update IP reputation (for learning)
   */
  updateReputation(ip, isGood) {
    if (isGood) {
      this.knownGoodIPs.add(ip);
      this.knownBadIPs.delete(ip);
    } else {
      this.knownBadIPs.add(ip);
      this.knownGoodIPs.delete(ip);
    }
    
    // Clear cache for this IP
    this.cache.del(`ip_${ip}`);
  }

  /**
   * Get statistics
   */
  getStats() {
    return {
      cacheSize: this.cache.keys().length,
      knownGoodIPs: this.knownGoodIPs.size,
      knownBadIPs: this.knownBadIPs.size,
      cacheHitRate: this.cache.getStats().hits / (this.cache.getStats().hits + this.cache.getStats().misses) || 0
    };
  }
}
