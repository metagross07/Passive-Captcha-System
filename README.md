# Passive CAPTCHA System

A revolutionary passive CAPTCHA system that eliminates traditional puzzle-based challenges through advanced behavioral analysis and multi-source signal aggregation.

## 🚀 Features

### Frontend Behavioral Tracking
- **Real-time mouse movement tracking** with velocity and acceleration analysis
- **Typing pattern recognition** (keystroke timing, intervals, rhythm)
- **Device fingerprinting** (screen resolution, browser info, timezone)
- **Interaction monitoring** (clicks, scrolls, session duration)
- **Interactive demo playground** for testing

### Backend Signal Aggregation
- **IP Reputation & Geolocation** - Analyze IP reputation, detect VPNs/proxies, geolocation anomalies
- **TLS Fingerprinting** - Detect automation through TLS handshake analysis and browser fingerprinting
- **Request Pattern Analysis** - Monitor request frequency, burst patterns, and behavioral anomalies
- **Latency & Jitter Monitoring** - Network-level anomaly detection through latency analysis
- **Multi-source Signal Fusion** - Combine all signals into unified risk assessment

### Real-time Capabilities
- **WebSocket Integration** - Live signal updates and real-time analysis
- **RESTful API** - Comprehensive endpoints for signal analysis
- **Performance Monitoring** - System health and analytics dashboard

## 🛠 Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Shadcn/ui** components
- **Recharts** for data visualization
- **Socket.io-client** for real-time communication

### Backend
- **Node.js** with Express
- **Socket.io** for WebSocket communication
- **TypeScript** for type safety
- **In-memory caching** with NodeCache
- **Rate limiting** and security middleware

## 📁 Project Structure

```
CAPTCHA Without Puzzles (1)/
├── workspace/shadcn-ui/          # Frontend React application
│   ├── src/
│   │   ├── components/           # UI components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── pages/               # Page components
│   │   └── lib/                 # Utilities
│   └── package.json
├── backend/                      # Backend Node.js application
│   ├── src/
│   │   ├── services/            # Signal analysis services
│   │   ├── models/              # Data models
│   │   ├── routes/              # API routes
│   │   └── server.js            # Main server file
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd "CAPTCHA Without Puzzles (1)"
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd workspace/shadcn-ui
   pnpm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd ../../backend
   npm install
   ```

### Running the Project

**Terminal 1 - Backend Server:**
```bash
cd backend
npm run dev
```
Backend runs on: http://localhost:3001

**Terminal 2 - Frontend Server:**
```bash
cd workspace/shadcn-ui
pnpm run dev
```
Frontend runs on: http://localhost:5173

## 🎯 How It Works

### 1. Frontend Behavioral Analysis
- Tracks mouse movements, typing patterns, and user interactions
- Calculates human probability scores based on behavioral patterns
- Provides real-time feedback and confidence scoring

### 2. Backend Signal Aggregation
- Collects network-level signals (IP reputation, TLS fingerprinting, request patterns, latency)
- Analyzes each signal for anomalies and automation indicators
- Fuses multiple signals into unified risk assessment

### 3. Multi-Source Decision Engine
- Combines frontend behavioral data with backend network signals
- Generates BLOCK/CHALLENGE/ALLOW decisions with confidence scores
- Provides real-time updates via WebSocket

## 📊 Signal Types

### IP Reputation Signal
- IP reputation scoring
- VPN/Proxy detection
- Geolocation analysis
- Risk assessment

### TLS Fingerprint Signal
- Browser fingerprinting
- Automation detection
- Cipher suite analysis
- Extension monitoring

### Request Pattern Signal
- Burst pattern detection
- Frequency analysis
- User agent rotation
- Timing consistency

### Latency Signal
- Network latency monitoring
- Jitter analysis
- Packet loss detection
- Robotic timing patterns

## 🔧 API Endpoints

### Signal Analysis
- `POST /api/signals/analyze` - Complete signal analysis
- `GET /api/signals/ip-reputation/:ip` - IP reputation analysis
- `POST /api/signals/tls-fingerprint` - TLS fingerprint analysis
- `GET /api/signals/request-pattern/:ip` - Request pattern analysis
- `GET /api/signals/latency/:ip` - Latency analysis

### Analytics & Monitoring
- `GET /api/analytics/system` - System analytics
- `GET /api/analytics/threats` - Threat detection summary
- `GET /api/analytics/performance` - Performance metrics
- `GET /api/analytics/health` - System health

### Health Checks
- `GET /api/health` - Basic health check
- `GET /api/health/detailed` - Detailed health information

## 🔌 WebSocket Events

### Client → Server
- `analyzeSignal` - Request signal analysis
- `behavioralData` - Send behavioral data for enhanced analysis

### Server → Client
- `systemStats` - Real-time system statistics
- `signalAnalysis` - Signal analysis results
- `enhancedAnalysis` - Enhanced analysis with behavioral data

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd workspace/shadcn-ui
vercel deploy
```

### Backend (Railway/Render)
```bash
cd backend
# Deploy to your preferred platform
```

### Environment Variables
```env
# Backend
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com

# Frontend
VITE_BACKEND_URL=https://your-backend-domain.com
```

## 🧪 Testing

### Manual Testing
1. Open the application in your browser
2. Navigate through different tabs (Overview, Backend, Live Data, Demo, Compare, Analytics)
3. Interact with the demo playground
4. Observe real-time behavioral tracking
5. Check backend signal aggregation in the Backend tab

### API Testing
```bash
# Health check
curl http://localhost:3001/api/health

# Signal analysis
curl -X POST http://localhost:3001/api/signals/analyze \
  -H "Content-Type: application/json" \
  -d '{"ip":"127.0.0.1","userAgent":"Mozilla/5.0..."}'
```

## 🔒 Security Features

- **Rate Limiting** - Prevent abuse and DDoS
- **Input Validation** - Sanitize all inputs
- **CORS Protection** - Configured for frontend integration
- **Helmet Security** - Security headers and protection
- **Error Handling** - Secure error responses

## 📈 Performance

- **In-memory Caching** - Fast signal retrieval
- **Efficient Algorithms** - Optimized for real-time processing
- **Memory Management** - Automatic cleanup of old data
- **Scalable Architecture** - Ready for horizontal scaling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🏆 Project Overview

**Advanced Passive CAPTCHA System** - A comprehensive security solution

This project demonstrates the future of web security through:
- **Zero-interruption user experience**
- **Advanced behavioral analysis**
- **Multi-source signal aggregation**
- **Real-time threat detection**
- **Machine learning integration**

---

**Revolutionary security that protects without interrupting.**
