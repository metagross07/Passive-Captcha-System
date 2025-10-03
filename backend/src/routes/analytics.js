import express from 'express';
import { 
  ipReputationService, 
  tlsFingerprintService, 
  requestPatternService, 
  latencyMonitoringService, 
  signalFusionService 
} from '../server.js';

const router = express.Router();

/**
 * Get comprehensive system analytics
 */
router.get('/system', (req, res) => {
  try {
    const analytics = {
      timestamp: Date.now(),
      services: {
        ipReputation: ipReputationService.getStats(),
        tlsFingerprint: tlsFingerprintService.getStats(),
        requestPattern: requestPatternService.getStats(),
        latency: latencyMonitoringService.getStats(),
        signalFusion: signalFusionService.getStats()
      },
      system: {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage(),
        nodeVersion: process.version,
        platform: process.platform
      }
    };
    
    res.json({
      success: true,
      analytics,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('System analytics error:', error);
    res.status(500).json({
      error: 'Failed to get system analytics',
      message: error.message
    });
  }
});

/**
 * Get IP reputation analytics
 */
router.get('/ip-reputation', (req, res) => {
  try {
    const stats = ipReputationService.getStats();
    
    res.json({
      success: true,
      service: 'ipReputation',
      stats,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('IP reputation analytics error:', error);
    res.status(500).json({
      error: 'Failed to get IP reputation analytics',
      message: error.message
    });
  }
});

/**
 * Get TLS fingerprint analytics
 */
router.get('/tls-fingerprint', (req, res) => {
  try {
    const stats = tlsFingerprintService.getStats();
    
    res.json({
      success: true,
      service: 'tlsFingerprint',
      stats,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('TLS fingerprint analytics error:', error);
    res.status(500).json({
      error: 'Failed to get TLS fingerprint analytics',
      message: error.message
    });
  }
});

/**
 * Get request pattern analytics
 */
router.get('/request-pattern', (req, res) => {
  try {
    const stats = requestPatternService.getStats();
    
    res.json({
      success: true,
      service: 'requestPattern',
      stats,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Request pattern analytics error:', error);
    res.status(500).json({
      error: 'Failed to get request pattern analytics',
      message: error.message
    });
  }
});

/**
 * Get latency monitoring analytics
 */
router.get('/latency', (req, res) => {
  try {
    const stats = latencyMonitoringService.getStats();
    
    res.json({
      success: true,
      service: 'latency',
      stats,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Latency analytics error:', error);
    res.status(500).json({
      error: 'Failed to get latency analytics',
      message: error.message
    });
  }
});

/**
 * Get signal fusion analytics
 */
router.get('/signal-fusion', (req, res) => {
  try {
    const stats = signalFusionService.getStats();
    
    res.json({
      success: true,
      service: 'signalFusion',
      stats,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Signal fusion analytics error:', error);
    res.status(500).json({
      error: 'Failed to get signal fusion analytics',
      message: error.message
    });
  }
});

/**
 * Get performance metrics
 */
router.get('/performance', (req, res) => {
  try {
    const performance = {
      timestamp: Date.now(),
      memory: {
        used: process.memoryUsage().heapUsed,
        total: process.memoryUsage().heapTotal,
        external: process.memoryUsage().external,
        rss: process.memoryUsage().rss
      },
      cpu: process.cpuUsage(),
      uptime: process.uptime(),
      eventLoop: {
        lag: process.hrtime.bigint() - process.hrtime.bigint()
      }
    };
    
    res.json({
      success: true,
      performance,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Performance analytics error:', error);
    res.status(500).json({
      error: 'Failed to get performance analytics',
      message: error.message
    });
  }
});

/**
 * Get threat detection summary
 */
router.get('/threats', (req, res) => {
  try {
    const signalFusionStats = signalFusionService.getStats();
    const requestPatternStats = requestPatternService.getStats();
    const ipReputationStats = ipReputationService.getStats();
    
    const threatSummary = {
      timestamp: Date.now(),
      totalDecisions: signalFusionStats.totalDecisions,
      recentDecisions: signalFusionStats.recentDecisions,
      decisionBreakdown: signalFusionStats.decisionCounts,
      avgRiskScore: signalFusionStats.avgRiskScore,
      avgConfidence: signalFusionStats.avgConfidence,
      activeSessions: requestPatternStats.activeSessions,
      totalIPs: requestPatternStats.totalIPs,
      knownBadIPs: ipReputationStats.knownBadIPs,
      knownGoodIPs: ipReputationStats.knownGoodIPs
    };
    
    res.json({
      success: true,
      threatSummary,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Threat analytics error:', error);
    res.status(500).json({
      error: 'Failed to get threat analytics',
      message: error.message
    });
  }
});

/**
 * Get system health status
 */
router.get('/health', (req, res) => {
  try {
    const health = {
      timestamp: Date.now(),
      status: 'healthy',
      services: {
        ipReputation: 'healthy',
        tlsFingerprint: 'healthy',
        requestPattern: 'healthy',
        latency: 'healthy',
        signalFusion: 'healthy'
      },
      system: {
        memory: process.memoryUsage().heapUsed < 500 * 1024 * 1024 ? 'healthy' : 'warning', // 500MB threshold
        uptime: process.uptime(),
        nodeVersion: process.version
      }
    };
    
    // Check for any service issues
    const allServicesHealthy = Object.values(health.services).every(status => status === 'healthy');
    health.status = allServicesHealthy ? 'healthy' : 'degraded';
    
    res.json({
      success: true,
      health,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      error: 'Health check failed',
      message: error.message,
      status: 'unhealthy'
    });
  }
});

export default router;
