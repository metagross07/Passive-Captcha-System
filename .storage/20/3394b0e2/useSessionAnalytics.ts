import { useState, useEffect } from 'react';
import { BehavioralData } from './useBehavioralData';

export interface SessionAnalytics {
  detectionRate: number;
  falsePositives: number;
  responseTime: number;
  userSatisfaction: number;
  threatsBlocked: number;
  requestsProcessed: number;
  weeklyData: Array<{ name: string; blocked: number; allowed: number }>;
  threatCategories: Array<{ name: string; value: number; color: string }>;
  trends: {
    detectionRate: string;
    falsePositives: string;
    responseTime: string;
    userSatisfaction: string;
  };
}

export const useSessionAnalytics = (behavioralData: BehavioralData) => {
  const [analytics, setAnalytics] = useState<SessionAnalytics>(() => {
    // Try to load from sessionStorage first
    const saved = sessionStorage.getItem('passiveCaptchaAnalytics');
    if (saved) {
      return JSON.parse(saved);
    }
    
    return {
      detectionRate: 85.0,
      falsePositives: 1.2,
      responseTime: 0.15,
      userSatisfaction: 8.5,
      threatsBlocked: 0,
      requestsProcessed: 0,
      weeklyData: [
        { name: 'Mon', blocked: 0, allowed: 0 },
        { name: 'Tue', blocked: 0, allowed: 0 },
        { name: 'Wed', blocked: 0, allowed: 0 },
        { name: 'Thu', blocked: 0, allowed: 0 },
        { name: 'Fri', blocked: 0, allowed: 0 },
        { name: 'Sat', blocked: 0, allowed: 0 },
        { name: 'Sun', blocked: 0, allowed: 0 }
      ],
      threatCategories: [
        { name: 'Bot Automation', value: 0, color: '#0B2E33' },
        { name: 'Suspicious Patterns', value: 0, color: '#4F7C82' },
        { name: 'Script Injection', value: 0, color: '#93B1B5' },
        { name: 'Human Activity', value: 100, color: '#B8E3E9' }
      ],
      trends: {
        detectionRate: '+0.0%',
        falsePositives: '+0.0%',
        responseTime: '+0.0s',
        userSatisfaction: '+0.0'
      }
    };
  });

  useEffect(() => {
    const updateAnalytics = () => {
      const totalInteractions = behavioralData.mouseData.length + behavioralData.typingData.length + behavioralData.clickCount;
      const sessionMinutes = Math.max(1, behavioralData.sessionDuration / 60000);
      
      // Calculate dynamic metrics based on user behavior
      const newDetectionRate = Math.min(99.5, 85 + (behavioralData.humanProbability * 10) + (totalInteractions * 0.1));
      const newFalsePositives = Math.max(0.1, 1.2 - (behavioralData.confidenceScore * 0.8));
      const newResponseTime = Math.max(0.08, 0.15 - (totalInteractions * 0.001));
      const newUserSatisfaction = Math.min(10, 8.5 + (behavioralData.humanProbability * 1.5));
      
      // Update weekly data (simulate current day activity)
      const today = new Date().getDay();
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const currentDay = dayNames[today];
      
      const newWeeklyData = analytics.weeklyData.map(day => {
        if (day.name === currentDay) {
          return {
            ...day,
            allowed: Math.floor(totalInteractions * 0.8),
            blocked: Math.floor(totalInteractions * 0.2 * (1 - behavioralData.humanProbability))
          };
        }
        return day;
      });

      // Update threat categories based on behavioral analysis
      const humanScore = behavioralData.humanProbability * 100;
      const suspiciousScore = Math.max(0, (1 - behavioralData.confidenceScore) * 30);
      const botScore = Math.max(0, (1 - behavioralData.humanProbability) * 40);
      const scriptScore = Math.max(0, 10 - (totalInteractions * 0.1));

      const newThreatCategories = [
        { name: 'Bot Automation', value: Math.round(botScore), color: '#0B2E33' },
        { name: 'Suspicious Patterns', value: Math.round(suspiciousScore), color: '#4F7C82' },
        { name: 'Script Injection', value: Math.round(scriptScore), color: '#93B1B5' },
        { name: 'Human Activity', value: Math.round(humanScore), color: '#B8E3E9' }
      ];

      // Calculate trends
      const detectionTrend = newDetectionRate > analytics.detectionRate ? 
        `+${(newDetectionRate - analytics.detectionRate).toFixed(1)}%` : 
        `${(newDetectionRate - analytics.detectionRate).toFixed(1)}%`;
      
      const fpTrend = newFalsePositives < analytics.falsePositives ? 
        `${(newFalsePositives - analytics.falsePositives).toFixed(1)}%` : 
        `+${(newFalsePositives - analytics.falsePositives).toFixed(1)}%`;

      const rtTrend = newResponseTime < analytics.responseTime ? 
        `${(newResponseTime - analytics.responseTime).toFixed(2)}s` : 
        `+${(newResponseTime - analytics.responseTime).toFixed(2)}s`;

      const usTrend = newUserSatisfaction > analytics.userSatisfaction ? 
        `+${(newUserSatisfaction - analytics.userSatisfaction).toFixed(1)}` : 
        `${(newUserSatisfaction - analytics.userSatisfaction).toFixed(1)}`;

      const updatedAnalytics = {
        detectionRate: newDetectionRate,
        falsePositives: newFalsePositives,
        responseTime: newResponseTime,
        userSatisfaction: newUserSatisfaction,
        threatsBlocked: Math.floor(totalInteractions * 0.1 * (1 - behavioralData.humanProbability)),
        requestsProcessed: totalInteractions,
        weeklyData: newWeeklyData,
        threatCategories: newThreatCategories,
        trends: {
          detectionRate: detectionTrend,
          falsePositives: fpTrend,
          responseTime: rtTrend,
          userSatisfaction: usTrend
        }
      };

      setAnalytics(updatedAnalytics);
      
      // Save to sessionStorage
      sessionStorage.setItem('passiveCaptchaAnalytics', JSON.stringify(updatedAnalytics));
    };

    if (behavioralData.sessionDuration > 1000) { // Only update after 1 second
      updateAnalytics();
    }
  }, [behavioralData, analytics.detectionRate, analytics.falsePositives, analytics.responseTime, analytics.userSatisfaction]);

  return analytics;
};