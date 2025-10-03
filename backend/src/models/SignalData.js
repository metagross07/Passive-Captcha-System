/**
 * Signal Data Models for Backend Signal Aggregation
 */

export class IPReputationSignal {
  constructor(data) {
    this.ip = data.ip;
    this.reputation = data.reputation || 'unknown'; // 'clean', 'suspicious', 'malicious', 'unknown'
    this.riskScore = data.riskScore || 0; // 0-100
    this.country = data.country || 'unknown';
    this.region = data.region || 'unknown';
    this.city = data.city || 'unknown';
    this.isp = data.isp || 'unknown';
    this.organization = data.organization || 'unknown';
    this.proxy = data.proxy || false;
    this.vpn = data.vpn || false;
    this.tor = data.tor || false;
    this.timestamp = data.timestamp || Date.now();
  }

  getAnomalyScore() {
    let score = 0;
    if (this.proxy) score += 30;
    if (this.vpn) score += 25;
    if (this.tor) score += 50;
    if (this.reputation === 'malicious') score += 80;
    if (this.reputation === 'suspicious') score += 40;
    return Math.min(100, score + this.riskScore);
  }
}

export class TLSFingerprintSignal {
  constructor(data) {
    this.fingerprint = data.fingerprint || '';
    this.cipherSuites = data.cipherSuites || [];
    this.extensions = data.extensions || [];
    this.supportedVersions = data.supportedVersions || [];
    this.ellipticCurves = data.ellipticCurves || [];
    this.signatureAlgorithms = data.signatureAlgorithms || [];
    this.anomalyScore = data.anomalyScore || 0;
    this.timestamp = data.timestamp || Date.now();
  }

  getUniquenessScore() {
    // Calculate how unique/common this TLS fingerprint is
    const commonFingerprints = [
      'chrome-common', 'firefox-common', 'safari-common', 'edge-common'
    ];
    
    if (commonFingerprints.includes(this.fingerprint)) {
      return 10; // Very common, likely legitimate
    }
    
    // More unique fingerprints might indicate automation
    return Math.min(100, this.cipherSuites.length * 2 + this.extensions.length * 3);
  }
}

export class RequestPatternSignal {
  constructor(data) {
    this.ip = data.ip;
    this.requestCount = data.requestCount || 0;
    this.burstCount = data.burstCount || 0;
    this.avgInterval = data.avgInterval || 0;
    this.intervalVariance = data.intervalVariance || 0;
    this.userAgents = data.userAgents || [];
    this.endpoints = data.endpoints || [];
    this.timestamp = data.timestamp || Date.now();
    this.windowStart = data.windowStart || Date.now();
  }

  getBurstScore() {
    let score = 0;
    
    // High request frequency
    if (this.requestCount > 100) score += 30;
    if (this.requestCount > 500) score += 20;
    
    // Burst patterns
    if (this.burstCount > 5) score += 25;
    if (this.burstCount > 10) score += 15;
    
    // Low interval variance (robotic)
    if (this.intervalVariance < 100) score += 20;
    
    // Multiple user agents (rotation)
    if (this.userAgents.length > 3) score += 15;
    
    return Math.min(100, score);
  }
}

export class LatencySignal {
  constructor(data) {
    this.ip = data.ip;
    this.avgLatency = data.avgLatency || 0;
    this.jitter = data.jitter || 0;
    this.packetLoss = data.packetLoss || 0;
    this.rttVariance = data.rttVariance || 0;
    this.timestamp = data.timestamp || Date.now();
  }

  getAnomalyScore() {
    let score = 0;
    
    // Unusually low latency (might be local/bot)
    if (this.avgLatency < 10) score += 20;
    
    // High jitter (network issues or automation)
    if (this.jitter > 100) score += 15;
    
    // Packet loss
    if (this.packetLoss > 0.05) score += 25;
    
    // Low RTT variance (consistent automation)
    if (this.rttVariance < 5) score += 10;
    
    return Math.min(100, score);
  }
}

export class AggregatedSignal {
  constructor(ipReputation, tlsFingerprint, requestPattern, latency) {
    this.ipReputation = ipReputation;
    this.tlsFingerprint = tlsFingerprint;
    this.requestPattern = requestPattern;
    this.latency = latency;
    this.timestamp = Date.now();
    this.overallRiskScore = this.calculateOverallRisk();
    this.confidence = this.calculateConfidence();
  }

  calculateOverallRisk() {
    const weights = {
      ipReputation: 0.3,
      tlsFingerprint: 0.2,
      requestPattern: 0.3,
      latency: 0.2
    };

    const scores = {
      ipReputation: this.ipReputation?.getAnomalyScore() || 0,
      tlsFingerprint: this.tlsFingerprint?.getUniquenessScore() || 0,
      requestPattern: this.requestPattern?.getBurstScore() || 0,
      latency: this.latency?.getAnomalyScore() || 0
    };

    return Object.keys(weights).reduce((total, key) => {
      return total + (scores[key] * weights[key]);
    }, 0);
  }

  calculateConfidence() {
    const signals = [
      this.ipReputation,
      this.tlsFingerprint,
      this.requestPattern,
      this.latency
    ].filter(signal => signal !== null && signal !== undefined);

    // More signals = higher confidence
    const signalCount = signals.length;
    const dataQuality = signals.reduce((sum, signal) => {
      return sum + (signal.timestamp ? 1 : 0);
    }, 0) / signalCount;

    return Math.min(1, (signalCount / 4) * dataQuality);
  }

  getRecommendation() {
    if (this.overallRiskScore > 70) {
      return {
        action: 'BLOCK',
        reason: 'High risk signals detected',
        confidence: this.confidence
      };
    } else if (this.overallRiskScore > 40) {
      return {
        action: 'CHALLENGE',
        reason: 'Moderate risk, additional verification needed',
        confidence: this.confidence
      };
    } else {
      return {
        action: 'ALLOW',
        reason: 'Low risk, normal traffic patterns',
        confidence: this.confidence
      };
    }
  }
}
