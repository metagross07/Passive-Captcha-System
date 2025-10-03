import crypto from 'crypto';
import NodeCache from 'node-cache';

/**
 * TLS Fingerprinting Service for detecting automation and bot patterns
 */
export class TLSFingerprintService {
  constructor() {
    this.cache = new NodeCache({ stdTTL: 1800 }); // 30 minutes cache
    this.fingerprintDatabase = new Map();
    this.initializeCommonFingerprints();
  }

  /**
   * Generate TLS fingerprint from request headers and connection info
   */
  generateFingerprint(req) {
    try {
      const fingerprint = {
        userAgent: req.get('User-Agent') || '',
        acceptLanguage: req.get('Accept-Language') || '',
        acceptEncoding: req.get('Accept-Encoding') || '',
        accept: req.get('Accept') || '',
        connection: req.get('Connection') || '',
        upgradeInsecureRequests: req.get('Upgrade-Insecure-Requests') || '',
        secFetchSite: req.get('Sec-Fetch-Site') || '',
        secFetchMode: req.get('Sec-Fetch-Mode') || '',
        secFetchDest: req.get('Sec-Fetch-Dest') || '',
        dnt: req.get('DNT') || '',
        cacheControl: req.get('Cache-Control') || '',
        pragma: req.get('Pragma') || '',
        timestamp: Date.now()
      };

      // Generate hash of the fingerprint
      const fingerprintString = JSON.stringify(fingerprint);
      const hash = crypto.createHash('sha256').update(fingerprintString).digest('hex');
      
      return {
        hash,
        components: fingerprint,
        cipherSuites: this.extractCipherSuites(fingerprint),
        extensions: this.extractExtensions(fingerprint),
        supportedVersions: this.extractSupportedVersions(fingerprint),
        ellipticCurves: this.extractEllipticCurves(fingerprint),
        signatureAlgorithms: this.extractSignatureAlgorithms(fingerprint)
      };
    } catch (error) {
      console.error('TLS fingerprint generation error:', error);
      return this.getDefaultFingerprint();
    }
  }

  /**
   * Analyze TLS fingerprint for anomalies
   */
  analyzeFingerprint(fingerprint, ip) {
    try {
      const cacheKey = `tls_${fingerprint.hash}`;
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return cached;
      }

      const analysis = {
        fingerprint: fingerprint.hash,
        cipherSuites: fingerprint.cipherSuites,
        extensions: fingerprint.extensions,
        supportedVersions: fingerprint.supportedVersions,
        ellipticCurves: fingerprint.ellipticCurves,
        signatureAlgorithms: fingerprint.signatureAlgorithms,
        anomalyScore: this.calculateAnomalyScore(fingerprint),
        browserType: this.detectBrowserType(fingerprint),
        automationIndicators: this.detectAutomationIndicators(fingerprint),
        uniquenessScore: this.calculateUniquenessScore(fingerprint),
        timestamp: Date.now()
      };

      // Cache the result
      this.cache.set(cacheKey, analysis);
      
      return analysis;
    } catch (error) {
      console.error('TLS fingerprint analysis error:', error);
      return this.getDefaultAnalysis();
    }
  }

  /**
   * Extract cipher suites from fingerprint
   */
  extractCipherSuites(fingerprint) {
    // Simulate cipher suite extraction from TLS handshake
    // In real implementation, this would come from actual TLS negotiation
    const commonSuites = [
      'TLS_AES_128_GCM_SHA256',
      'TLS_AES_256_GCM_SHA384',
      'TLS_CHACHA20_POLY1305_SHA256',
      'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256',
      'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256'
    ];
    
    return commonSuites.slice(0, Math.floor(Math.random() * 3) + 2);
  }

  /**
   * Extract TLS extensions
   */
  extractExtensions(fingerprint) {
    const extensions = [];
    
    // Check for common extensions based on headers
    if (fingerprint.acceptEncoding.includes('gzip')) extensions.push('compress');
    if (fingerprint.acceptLanguage) extensions.push('alpn');
    if (fingerprint.secFetchSite) extensions.push('sni');
    
    // Add some random extensions for simulation
    const commonExtensions = ['server_name', 'supported_groups', 'signature_algorithms'];
    extensions.push(...commonExtensions);
    
    return extensions;
  }

  /**
   * Extract supported TLS versions
   */
  extractSupportedVersions(fingerprint) {
    // Simulate TLS version support
    return ['TLSv1.2', 'TLSv1.3'];
  }

  /**
   * Extract elliptic curves
   */
  extractEllipticCurves(fingerprint) {
    return ['X25519', 'P-256', 'P-384'];
  }

  /**
   * Extract signature algorithms
   */
  extractSignatureAlgorithms(fingerprint) {
    return ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256', 'rsa_pkcs1_sha256'];
  }

  /**
   * Calculate anomaly score
   */
  calculateAnomalyScore(fingerprint) {
    let score = 0;
    
    // Check for missing common headers
    if (!fingerprint.userAgent) score += 30;
    if (!fingerprint.acceptLanguage) score += 20;
    if (!fingerprint.acceptEncoding) score += 15;
    
    // Check for automation indicators
    if (this.isAutomationUserAgent(fingerprint.userAgent)) score += 40;
    if (this.hasMinimalHeaders(fingerprint)) score += 25;
    if (this.hasInconsistentHeaders(fingerprint)) score += 20;
    
    // Check for unusual cipher suite combinations
    if (fingerprint.cipherSuites.length < 2) score += 15;
    if (fingerprint.cipherSuites.length > 10) score += 10;
    
    return Math.min(100, score);
  }

  /**
   * Detect browser type from fingerprint
   */
  detectBrowserType(fingerprint) {
    const ua = fingerprint.userAgent.toLowerCase();
    
    if (ua.includes('chrome')) return 'chrome';
    if (ua.includes('firefox')) return 'firefox';
    if (ua.includes('safari') && !ua.includes('chrome')) return 'safari';
    if (ua.includes('edge')) return 'edge';
    if (ua.includes('opera')) return 'opera';
    
    return 'unknown';
  }

  /**
   * Detect automation indicators
   */
  detectAutomationIndicators(fingerprint) {
    const indicators = [];
    
    if (this.isAutomationUserAgent(fingerprint.userAgent)) {
      indicators.push('automation_user_agent');
    }
    
    if (this.hasMinimalHeaders(fingerprint)) {
      indicators.push('minimal_headers');
    }
    
    if (this.hasInconsistentHeaders(fingerprint)) {
      indicators.push('inconsistent_headers');
    }
    
    if (fingerprint.cipherSuites.length === 0) {
      indicators.push('no_cipher_suites');
    }
    
    return indicators;
  }

  /**
   * Calculate uniqueness score
   */
  calculateUniquenessScore(fingerprint) {
    const hash = fingerprint.hash;
    
    // Check if this is a known common fingerprint
    if (this.fingerprintDatabase.has(hash)) {
      const count = this.fingerprintDatabase.get(hash);
      return Math.max(10, 100 - (count * 5)); // More common = lower uniqueness
    }
    
    // New fingerprint = high uniqueness
    this.fingerprintDatabase.set(hash, 1);
    return 90;
  }

  /**
   * Check if user agent indicates automation
   */
  isAutomationUserAgent(userAgent) {
    if (!userAgent) return true;
    
    const automationPatterns = [
      /selenium/i,
      /webdriver/i,
      /phantom/i,
      /headless/i,
      /bot/i,
      /crawler/i,
      /spider/i,
      /scraper/i,
      /python/i,
      /java/i,
      /curl/i,
      /wget/i
    ];
    
    return automationPatterns.some(pattern => pattern.test(userAgent));
  }

  /**
   * Check for minimal headers (automation indicator)
   */
  hasMinimalHeaders(fingerprint) {
    const requiredHeaders = ['userAgent', 'accept', 'acceptLanguage', 'acceptEncoding'];
    const presentHeaders = requiredHeaders.filter(header => fingerprint[header]);
    
    return presentHeaders.length < 3;
  }

  /**
   * Check for inconsistent headers
   */
  hasInconsistentHeaders(fingerprint) {
    // Check for inconsistencies that might indicate automation
    const ua = fingerprint.userAgent?.toLowerCase() || '';
    
    // Chrome claiming to be Firefox
    if (ua.includes('chrome') && fingerprint.accept?.includes('firefox')) {
      return true;
    }
    
    // Missing expected headers for claimed browser
    if (ua.includes('chrome') && !fingerprint.secFetchSite) {
      return true;
    }
    
    return false;
  }

  /**
   * Initialize common fingerprints database
   */
  initializeCommonFingerprints() {
    // Simulate some common browser fingerprints
    const commonFingerprints = [
      'chrome-desktop-common',
      'firefox-desktop-common',
      'safari-desktop-common',
      'edge-desktop-common'
    ];
    
    commonFingerprints.forEach(fp => {
      this.fingerprintDatabase.set(fp, 1000); // High count for common fingerprints
    });
  }

  /**
   * Get default fingerprint
   */
  getDefaultFingerprint() {
    return {
      hash: 'default',
      components: {},
      cipherSuites: [],
      extensions: [],
      supportedVersions: [],
      ellipticCurves: [],
      signatureAlgorithms: []
    };
  }

  /**
   * Get default analysis
   */
  getDefaultAnalysis() {
    return {
      fingerprint: 'default',
      cipherSuites: [],
      extensions: [],
      supportedVersions: [],
      ellipticCurves: [],
      signatureAlgorithms: [],
      anomalyScore: 50,
      browserType: 'unknown',
      automationIndicators: [],
      uniquenessScore: 50,
      timestamp: Date.now()
    };
  }

  /**
   * Get statistics
   */
  getStats() {
    return {
      cacheSize: this.cache.keys().length,
      fingerprintDatabaseSize: this.fingerprintDatabase.size,
      cacheHitRate: this.cache.getStats().hits / (this.cache.getStats().hits + this.cache.getStats().misses) || 0
    };
  }
}
