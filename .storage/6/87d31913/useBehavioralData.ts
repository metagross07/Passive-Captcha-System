import { useState, useEffect, useCallback } from 'react';

export interface MouseData {
  x: number;
  y: number;
  timestamp: number;
  velocity: number;
  acceleration: number;
}

export interface TypingData {
  keyCode: string;
  timestamp: number;
  duration: number;
  interval: number;
}

export interface DeviceFingerprint {
  screenWidth: number;
  screenHeight: number;
  userAgent: string;
  timezone: string;
  language: string;
  platform: string;
  cookieEnabled: boolean;
  doNotTrack: string | null;
  colorDepth: number;
  pixelRatio: number;
}

export interface BehavioralData {
  mouseData: MouseData[];
  typingData: TypingData[];
  deviceFingerprint: DeviceFingerprint;
  clickCount: number;
  scrollEvents: number;
  sessionDuration: number;
  humanProbability: number;
  confidenceScore: number;
}

export const useBehavioralData = () => {
  const [behavioralData, setBehavioralData] = useState<BehavioralData>({
    mouseData: [],
    typingData: [],
    deviceFingerprint: {
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      userAgent: navigator.userAgent,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack,
      colorDepth: window.screen.colorDepth,
      pixelRatio: window.devicePixelRatio,
    },
    clickCount: 0,
    scrollEvents: 0,
    sessionDuration: 0,
    humanProbability: 0,
    confidenceScore: 0,
  });

  const [sessionStart] = useState(Date.now());
  const [lastMousePosition, setLastMousePosition] = useState({ x: 0, y: 0, timestamp: 0 });
  const [lastKeyPress, setLastKeyPress] = useState(0);

  const calculateVelocity = useCallback((x1: number, y1: number, x2: number, y2: number, t1: number, t2: number) => {
    const distance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    const time = (t2 - t1) / 1000; // Convert to seconds
    return time > 0 ? distance / time : 0;
  }, []);

  const calculateHumanProbability = useCallback((data: BehavioralData) => {
    let score = 0;
    let factors = 0;

    // Mouse movement analysis
    if (data.mouseData.length > 10) {
      const avgVelocity = data.mouseData.reduce((sum, point) => sum + point.velocity, 0) / data.mouseData.length;
      const velocityVariance = data.mouseData.reduce((sum, point) => sum + Math.pow(point.velocity - avgVelocity, 2), 0) / data.mouseData.length;
      
      // Human-like velocity patterns (not too consistent, not too erratic)
      if (avgVelocity > 50 && avgVelocity < 500 && velocityVariance > 100) {
        score += 25;
      }
      factors++;
    }

    // Typing pattern analysis
    if (data.typingData.length > 5) {
      const intervals = data.typingData.slice(1).map((key, i) => key.timestamp - data.typingData[i].timestamp);
      const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
      
      // Human typing patterns (variable intervals, not too fast)
      if (avgInterval > 80 && avgInterval < 400) {
        score += 25;
      }
      factors++;
    }

    // Device fingerprint consistency
    if (data.deviceFingerprint.cookieEnabled && data.deviceFingerprint.colorDepth >= 24) {
      score += 20;
    }
    factors++;

    // Interaction patterns
    if (data.clickCount > 0 && data.scrollEvents > 0) {
      score += 15;
    }
    factors++;

    // Session duration (humans spend time on pages)
    if (data.sessionDuration > 5000) {
      score += 15;
    }
    factors++;

    const probability = factors > 0 ? score / (factors * 20) : 0;
    const confidence = Math.min(0.95, probability + (data.mouseData.length + data.typingData.length) / 200);
    
    return { probability: Math.min(1, probability), confidence };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const velocity = lastMousePosition.timestamp > 0 
        ? calculateVelocity(lastMousePosition.x, lastMousePosition.y, e.clientX, e.clientY, lastMousePosition.timestamp, now)
        : 0;

      const acceleration = behavioralData.mouseData.length > 0 
        ? velocity - behavioralData.mouseData[behavioralData.mouseData.length - 1].velocity
        : 0;

      setBehavioralData(prev => {
        const newMouseData = [...prev.mouseData, {
          x: e.clientX,
          y: e.clientY,
          timestamp: now,
          velocity,
          acceleration,
        }].slice(-100); // Keep last 100 points

        const newData = {
          ...prev,
          mouseData: newMouseData,
          sessionDuration: now - sessionStart,
        };

        const { probability, confidence } = calculateHumanProbability(newData);
        return {
          ...newData,
          humanProbability: probability,
          confidenceScore: confidence,
        };
      });

      setLastMousePosition({ x: e.clientX, y: e.clientY, timestamp: now });
    };

    const handleKeyPress = (e: KeyboardEvent) => {
      const now = Date.now();
      const interval = lastKeyPress > 0 ? now - lastKeyPress : 0;

      setBehavioralData(prev => {
        const newTypingData = [...prev.typingData, {
          keyCode: e.code,
          timestamp: now,
          duration: 0, // Could be calculated with keyup
          interval,
        }].slice(-50); // Keep last 50 keystrokes

        const newData = {
          ...prev,
          typingData: newTypingData,
          sessionDuration: now - sessionStart,
        };

        const { probability, confidence } = calculateHumanProbability(newData);
        return {
          ...newData,
          humanProbability: probability,
          confidenceScore: confidence,
        };
      });

      setLastKeyPress(now);
    };

    const handleClick = () => {
      setBehavioralData(prev => ({
        ...prev,
        clickCount: prev.clickCount + 1,
      }));
    };

    const handleScroll = () => {
      setBehavioralData(prev => ({
        ...prev,
        scrollEvents: prev.scrollEvents + 1,
      }));
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('keypress', handleKeyPress);
    document.addEventListener('click', handleClick);
    document.addEventListener('scroll', handleScroll);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('keypress', handleKeyPress);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('scroll', handleScroll);
    };
  }, [lastMousePosition, lastKeyPress, behavioralData.mouseData, sessionStart, calculateVelocity, calculateHumanProbability]);

  return behavioralData;
};