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
 * Analyze all signals for a given request
 */
router.post('/analyze', async (req, res) => {
  try {
    const { ip, userAgent, sessionData, behavioralData } = req.body;
    
    if (!ip) {
      return res.status(400).json({ error: 'IP address is required' });
    }
    
    // Analyze IP reputation
    const ipReputationData = await ipReputationService.analyzeIP(ip, userAgent, sessionData);
    
    // Generate and analyze TLS fingerprint
    const tlsFingerprintData = tlsFingerprintService.generateFingerprint(req);
    const tlsAnalysis = tlsFingerprintService.analyzeFingerprint(tlsFingerprintData, ip);
    
    // Get request pattern analysis
    const requestPatternData = requestPatternService.getPatternAnalysis(ip);
    
    // Get latency analysis
    const latencyData = latencyMonitoringService.getLatencyAnalysis(ip);
    
    // Fuse all signals
    const fusedResult = signalFusionService.fuseSignals(
      ipReputationData,
      tlsAnalysis,
      requestPatternData,
      latencyData,
      behavioralData
    );
    
    res.json({
      success: true,
      timestamp: Date.now(),
      ip,
      signals: {
        ipReputation: ipReputationData,
        tlsFingerprint: tlsAnalysis,
        requestPattern: requestPatternData,
        latency: latencyData
      },
      fusion: fusedResult
    });
  } catch (error) {
    console.error('Signal analysis error:', error);
    res.status(500).json({
      error: 'Signal analysis failed',
      message: error.message
    });
  }
});

/**
 * Get IP reputation analysis
 */
router.get('/ip-reputation/:ip', async (req, res) => {
  try {
    const { ip } = req.params;
    const { userAgent, sessionData } = req.query;
    
    const analysis = await ipReputationService.analyzeIP(ip, userAgent, sessionData);
    
    res.json({
      success: true,
      ip,
      analysis,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('IP reputation analysis error:', error);
    res.status(500).json({
      error: 'IP reputation analysis failed',
      message: error.message
    });
  }
});

/**
 * Get TLS fingerprint analysis
 */
router.post('/tls-fingerprint', (req, res) => {
  try {
    const fingerprint = tlsFingerprintService.generateFingerprint(req);
    const analysis = tlsFingerprintService.analyzeFingerprint(fingerprint, req.ip);
    
    res.json({
      success: true,
      fingerprint,
      analysis,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('TLS fingerprint analysis error:', error);
    res.status(500).json({
      error: 'TLS fingerprint analysis failed',
      message: error.message
    });
  }
});

/**
 * Get request pattern analysis
 */
router.get('/request-pattern/:ip', (req, res) => {
  try {
    const { ip } = req.params;
    const analysis = requestPatternService.getPatternAnalysis(ip);
    
    res.json({
      success: true,
      ip,
      analysis,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Request pattern analysis error:', error);
    res.status(500).json({
      error: 'Request pattern analysis failed',
      message: error.message
    });
  }
});

/**
 * Get latency analysis
 */
router.get('/latency/:ip', (req, res) => {
  try {
    const { ip } = req.params;
    const analysis = latencyMonitoringService.getLatencyAnalysis(ip);
    
    res.json({
      success: true,
      ip,
      analysis,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Latency analysis error:', error);
    res.status(500).json({
      error: 'Latency analysis failed',
      message: error.message
    });
  }
});

/**
 * Get decision history for an IP
 */
router.get('/decision-history/:ip', (req, res) => {
  try {
    const { ip } = req.params;
    const history = signalFusionService.getDecisionHistory(ip);
    
    res.json({
      success: true,
      ip,
      history,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Decision history error:', error);
    res.status(500).json({
      error: 'Failed to get decision history',
      message: error.message
    });
  }
});

/**
 * Provide feedback on a decision
 */
router.post('/feedback', (req, res) => {
  try {
    const { ip, decision, wasCorrect, feedback } = req.body;
    
    if (!ip || !decision || typeof wasCorrect !== 'boolean') {
      return res.status(400).json({ error: 'Invalid feedback data' });
    }
    
    signalFusionService.learnFromFeedback(ip, decision, wasCorrect, feedback);
    
    res.json({
      success: true,
      message: 'Feedback recorded successfully',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({
      error: 'Failed to record feedback',
      message: error.message
    });
  }
});

/**
 * Update IP reputation
 */
router.post('/ip-reputation/:ip/update', (req, res) => {
  try {
    const { ip } = req.params;
    const { isGood } = req.body;
    
    if (typeof isGood !== 'boolean') {
      return res.status(400).json({ error: 'isGood must be a boolean' });
    }
    
    ipReputationService.updateReputation(ip, isGood);
    
    res.json({
      success: true,
      message: 'IP reputation updated successfully',
      ip,
      isGood,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('IP reputation update error:', error);
    res.status(500).json({
      error: 'Failed to update IP reputation',
      message: error.message
    });
  }
});

/**
 * Get real-time signal analysis for WebSocket
 */
router.post('/realtime', async (req, res) => {
  try {
    const { ip, userAgent, sessionData, behavioralData } = req.body;
    
    if (!ip) {
      return res.status(400).json({ error: 'IP address is required' });
    }
    
    // Quick analysis for real-time updates
    const ipReputationData = await ipReputationService.analyzeIP(ip, userAgent, sessionData);
    const requestPatternData = requestPatternService.getPatternAnalysis(ip);
    const latencyData = latencyMonitoringService.getLatencyAnalysis(ip);
    
    // Simplified fusion for real-time
    const quickFusion = signalFusionService.fuseSignals(
      ipReputationData,
      null, // Skip TLS for real-time
      requestPatternData,
      latencyData,
      behavioralData
    );
    
    res.json({
      success: true,
      timestamp: Date.now(),
      ip,
      quickAnalysis: {
        ipReputation: ipReputationData,
        requestPattern: requestPatternData,
        latency: latencyData
      },
      quickFusion
    });
  } catch (error) {
    console.error('Real-time analysis error:', error);
    res.status(500).json({
      error: 'Real-time analysis failed',
      message: error.message
    });
  }
});

export default router;
