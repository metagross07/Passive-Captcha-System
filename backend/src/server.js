import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';
import slowDown from 'express-slow-down';
import dotenv from 'dotenv';

// Import services
import { IPReputationService } from './services/IPReputationService.js';
import { TLSFingerprintService } from './services/TLSFingerprintService.js';
import { RequestPatternService } from './services/RequestPatternService.js';
import { LatencyMonitoringService } from './services/LatencyMonitoringService.js';
import { SignalFusionService } from './services/SignalFusionService.js';

// Import routes
import signalRoutes from './routes/signals.js';
import analyticsRoutes from './routes/analytics.js';
import healthRoutes from './routes/health.js';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// Initialize services
const ipReputationService = new IPReputationService();
const tlsFingerprintService = new TLSFingerprintService();
const requestPatternService = new RequestPatternService();
const latencyMonitoringService = new LatencyMonitoringService();
const signalFusionService = new SignalFusionService();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minutes
  delayAfter: 50, // allow 50 requests per 15 minutes, then...
  delayMs: () => 500 // begin adding 500ms of delay per request above 50
});

app.use(limiter);
app.use(speedLimiter);

// Request logging middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  
  // Record request pattern
  requestPatternService.recordRequest(req);
  
  // Record latency
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    latencyMonitoringService.recordLatency(req, responseTime);
  });
  
  next();
});

// Routes
app.use('/api/signals', signalRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/health', healthRoutes);

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Send initial system stats
  socket.emit('systemStats', {
    ipReputation: ipReputationService.getStats(),
    tlsFingerprint: tlsFingerprintService.getStats(),
    requestPattern: requestPatternService.getStats(),
    latency: latencyMonitoringService.getStats(),
    signalFusion: signalFusionService.getStats()
  });
  
  // Handle signal analysis requests
  socket.on('analyzeSignal', async (data) => {
    try {
      const result = await analyzeAllSignals(data);
      socket.emit('signalAnalysis', result);
    } catch (error) {
      socket.emit('error', { message: 'Signal analysis failed', error: error.message });
    }
  });
  
  // Handle behavioral data
  socket.on('behavioralData', async (data) => {
    try {
      const result = await analyzeWithBehavioralData(data);
      socket.emit('enhancedAnalysis', result);
    } catch (error) {
      socket.emit('error', { message: 'Enhanced analysis failed', error: error.message });
    }
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Signal analysis function
async function analyzeAllSignals(requestData) {
  const { ip, userAgent, sessionData } = requestData;
  
  // Analyze IP reputation
  const ipReputationData = await ipReputationService.analyzeIP(ip, userAgent, sessionData);
  
  // Generate TLS fingerprint
  const tlsFingerprintData = tlsFingerprintService.generateFingerprint({
    get: (header) => requestData.headers?.[header] || '',
    path: requestData.path || '/',
    method: requestData.method || 'GET'
  });
  
  // Analyze TLS fingerprint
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
    latencyData
  );
  
  return {
    ip,
    timestamp: Date.now(),
    signals: {
      ipReputation: ipReputationData,
      tlsFingerprint: tlsAnalysis,
      requestPattern: requestPatternData,
      latency: latencyData
    },
    fusion: fusedResult
  };
}

// Enhanced analysis with behavioral data
async function analyzeWithBehavioralData(data) {
  const { ip, userAgent, sessionData, behavioralData } = data;
  
  // Get base signal analysis
  const baseAnalysis = await analyzeAllSignals({ ip, userAgent, sessionData });
  
  // Enhance with behavioral data
  const enhancedFusion = signalFusionService.fuseSignals(
    baseAnalysis.signals.ipReputation,
    baseAnalysis.signals.tlsFingerprint,
    baseAnalysis.signals.requestPattern,
    baseAnalysis.signals.latency,
    behavioralData
  );
  
  return {
    ...baseAnalysis,
    enhancedFusion,
    behavioralData
  };
}

// Broadcast system stats periodically
setInterval(() => {
  const stats = {
    timestamp: Date.now(),
    ipReputation: ipReputationService.getStats(),
    tlsFingerprint: tlsFingerprintService.getStats(),
    requestPattern: requestPatternService.getStats(),
    latency: latencyMonitoringService.getStats(),
    signalFusion: signalFusionService.getStats()
  };
  
  io.emit('systemStats', stats);
}, 30000); // Every 30 seconds

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: 'The requested resource was not found'
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Passive CAPTCHA Backend Server running on port ${PORT}`);
  console.log(`📊 Signal Aggregation System initialized`);
  console.log(`🔗 WebSocket server ready for real-time connections`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

export { 
  ipReputationService, 
  tlsFingerprintService, 
  requestPatternService, 
  latencyMonitoringService, 
  signalFusionService 
};
