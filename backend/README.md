# Passive CAPTCHA Backend - Signal Aggregation System

A comprehensive backend system for multi-source signal aggregation and bot detection using network-level signals, behavioral analysis, and machine learning-based decision fusion.

## 🚀 Features

### Core Signal Collection
- **IP Reputation & Geolocation**: Analyze IP reputation, detect VPNs/proxies, geolocation anomalies
- **TLS Fingerprinting**: Detect automation through TLS handshake analysis and browser fingerprinting
- **Request Pattern Analysis**: Monitor request frequency, burst patterns, and behavioral anomalies
- **Latency & Jitter Monitoring**: Network-level anomaly detection through latency analysis

### Signal Fusion Engine
- **Multi-source Aggregation**: Combine all signals into unified risk assessment
- **Machine Learning Integration**: Adaptive weights and threshold adjustment
- **Real-time Decision Making**: Instant BLOCK/CHALLENGE/ALLOW decisions
- **Confidence Scoring**: Reliability assessment for each decision

### Real-time Capabilities
- **WebSocket Integration**: Live signal updates and real-time analysis
- **RESTful API**: Comprehensive endpoints for signal analysis
- **Performance Monitoring**: System health and analytics dashboard

## 📁 Project Structure

```
backend/
├── src/
│   ├── models/
│   │   └── SignalData.js          # Data models for all signal types
│   ├── services/
│   │   ├── IPReputationService.js      # IP reputation & geolocation
│   │   ├── TLSFingerprintService.js    # TLS fingerprinting
│   │   ├── RequestPatternService.js    # Request pattern analysis
│   │   ├── LatencyMonitoringService.js # Latency & jitter monitoring
│   │   └── SignalFusionService.js      # Multi-source signal fusion
│   ├── routes/
│   │   ├── signals.js             # Signal analysis endpoints
│   │   ├── analytics.js           # Analytics & monitoring
│   │   └── health.js              # Health check endpoints
│   └── server.js                  # Main server with WebSocket
├── package.json
├── env.example
└── README.md
```

## 🛠 Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Start Production Server**
   ```bash
   npm start
   ```

## 🔧 Configuration

### Environment Variables

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Security
JWT_SECRET=your-jwt-secret-key
API_KEY=your-api-key

# External Services (Optional)
IP_REPUTATION_API_KEY=your-ip-reputation-api-key
GEOIP_API_KEY=your-geoip-api-key

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Cache Configuration
CACHE_TTL=300
MAX_CACHE_SIZE=1000
```

## 📡 API Endpoints

### Signal Analysis
- `POST /api/signals/analyze` - Complete signal analysis
- `GET /api/signals/ip-reputation/:ip` - IP reputation analysis
- `POST /api/signals/tls-fingerprint` - TLS fingerprint analysis
- `GET /api/signals/request-pattern/:ip` - Request pattern analysis
- `GET /api/signals/latency/:ip` - Latency analysis

### Analytics & Monitoring
- `GET /api/analytics/system` - Comprehensive system analytics
- `GET /api/analytics/threats` - Threat detection summary
- `GET /api/analytics/performance` - Performance metrics
- `GET /api/analytics/health` - System health status

### Health Checks
- `GET /api/health` - Basic health check
- `GET /api/health/detailed` - Detailed health information
- `GET /api/health/ready` - Readiness probe
- `GET /api/health/live` - Liveness probe

## 🔌 WebSocket Events

### Client → Server
- `analyzeSignal` - Request signal analysis
- `behavioralData` - Send behavioral data for enhanced analysis

### Server → Client
- `systemStats` - Real-time system statistics
- `signalAnalysis` - Signal analysis results
- `enhancedAnalysis` - Enhanced analysis with behavioral data

## 🧠 Signal Types

### 1. IP Reputation Signal
```javascript
{
  ip: "192.168.1.1",
  reputation: "clean|suspicious|malicious|unknown",
  riskScore: 0-100,
  country: "US",
  region: "CA",
  city: "San Francisco",
  isp: "Comcast",
  proxy: false,
  vpn: false,
  tor: false,
  anomalies: [...]
}
```

### 2. TLS Fingerprint Signal
```javascript
{
  fingerprint: "sha256_hash",
  cipherSuites: [...],
  extensions: [...],
  supportedVersions: [...],
  anomalyScore: 0-100,
  browserType: "chrome|firefox|safari|unknown",
  automationIndicators: [...]
}
```

### 3. Request Pattern Signal
```javascript
{
  ip: "192.168.1.1",
  requestCount: 150,
  burstCount: 5,
  avgInterval: 2000,
  intervalVariance: 500,
  userAgents: [...],
  endpoints: [...],
  patterns: {...}
}
```

### 4. Latency Signal
```javascript
{
  ip: "192.168.1.1",
  avgLatency: 45,
  jitter: 12,
  packetLoss: 0.01,
  rttVariance: 8,
  latencyTrend: "stable|increasing|decreasing",
  anomalies: [...]
}
```

## 🎯 Decision Engine

### Risk Assessment
- **Overall Risk Score**: 0-100 (weighted combination of all signals)
- **Confidence Level**: 0-1 (data quality and signal availability)
- **Decision Thresholds**: Configurable BLOCK/CHALLENGE/ALLOW thresholds

### Decision Types
- **BLOCK**: High risk, immediate blocking
- **CHALLENGE**: Medium risk, additional verification required
- **ALLOW**: Low risk, normal traffic

### Adaptive Learning
- **Feedback Integration**: Learn from decision outcomes
- **Weight Adjustment**: Dynamically adjust signal weights
- **Threshold Optimization**: Optimize decision thresholds

## 📊 Monitoring & Analytics

### Real-time Metrics
- Request patterns and burst detection
- IP reputation tracking
- TLS fingerprint analysis
- Latency and jitter monitoring
- Decision accuracy and confidence

### System Health
- Memory usage and performance
- Cache hit rates
- Service availability
- Error rates and response times

## 🔒 Security Features

- **Rate Limiting**: Prevent abuse and DDoS
- **Input Validation**: Sanitize all inputs
- **CORS Protection**: Configured for frontend integration
- **Helmet Security**: Security headers and protection
- **Error Handling**: Secure error responses

## 🚀 Performance

- **In-memory Caching**: Fast signal retrieval
- **Efficient Algorithms**: Optimized for real-time processing
- **Memory Management**: Automatic cleanup of old data
- **Scalable Architecture**: Ready for horizontal scaling

## 🔄 Integration

### Frontend Integration
```javascript
// WebSocket connection
const socket = io('http://localhost:3001');

// Send behavioral data
socket.emit('behavioralData', {
  ip: '192.168.1.1',
  behavioralData: {
    mouseData: [...],
    typingData: [...],
    sessionDuration: 5000
  }
});

// Receive analysis
socket.on('enhancedAnalysis', (result) => {
  console.log('Risk Score:', result.enhancedFusion.signal.overallRiskScore);
  console.log('Decision:', result.enhancedFusion.decision.action);
});
```

### REST API Integration
```javascript
// Complete signal analysis
const response = await fetch('/api/signals/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    ip: '192.168.1.1',
    userAgent: 'Mozilla/5.0...',
    behavioralData: { ... }
  })
});

const analysis = await response.json();
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Health check
curl http://localhost:3001/api/health

# Signal analysis
curl -X POST http://localhost:3001/api/signals/analyze \
  -H "Content-Type: application/json" \
  -d '{"ip":"192.168.1.1","userAgent":"Mozilla/5.0..."}'
```

## 📈 Future Enhancements

- **Database Integration**: Persistent storage for historical data
- **Machine Learning Models**: Advanced ML-based threat detection
- **External API Integration**: Real IP reputation services
- **Distributed Architecture**: Multi-node deployment
- **Advanced Analytics**: Detailed reporting and insights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

---

**Built for Hackathon 2025** - Advanced Passive CAPTCHA System
