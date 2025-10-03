import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, AlertTriangle, Brain, Activity, Mouse, Keyboard } from 'lucide-react';
import { BehavioralData } from '@/hooks/useBehavioralData';

interface DemoResultsProps {
  isVisible: boolean;
  behavioralData: BehavioralData;
  simulationMode: boolean;
}

export const DemoResults: React.FC<DemoResultsProps> = ({ isVisible, behavioralData, simulationMode }) => {
  if (!isVisible) return null;

  const getDetectionResult = () => {
    if (simulationMode) {
      return {
        status: 'BOT DETECTED',
        confidence: 0.95,
        color: 'bg-red-500',
        icon: XCircle,
        description: 'Automated behavior patterns detected'
      };
    } else if (behavioralData.humanProbability > 0.8) {
      return {
        status: 'HUMAN VERIFIED',
        confidence: behavioralData.confidenceScore,
        color: 'bg-green-500',
        icon: CheckCircle,
        description: 'Natural human behavioral patterns confirmed'
      };
    } else {
      return {
        status: 'SUSPICIOUS ACTIVITY',
        confidence: behavioralData.confidenceScore,
        color: 'bg-yellow-500',
        icon: AlertTriangle,
        description: 'Unusual patterns detected, additional verification may be required'
      };
    }
  };

  const result = getDetectionResult();

  const behaviorAnalysis = [
    {
      category: 'Mouse Movement',
      icon: Mouse,
      score: simulationMode ? 25 : Math.min(100, (behavioralData.mouseData.length * 2)),
      details: simulationMode ? 
        'Robotic movement patterns, consistent velocity' : 
        `${behavioralData.mouseData.length} movement points, natural velocity variation`,
      status: simulationMode ? 'suspicious' : 'normal'
    },
    {
      category: 'Typing Patterns',
      icon: Keyboard,
      score: simulationMode ? 15 : Math.min(100, (behavioralData.typingData.length * 5)),
      details: simulationMode ? 
        'Mechanical timing, no human rhythm' : 
        `${behavioralData.typingData.length} keystrokes, human-like intervals`,
      status: simulationMode ? 'suspicious' : 'normal'
    },
    {
      category: 'Interaction Flow',
      icon: Activity,
      score: simulationMode ? 20 : Math.min(100, ((behavioralData.clickCount + behavioralData.scrollEvents) * 10)),
      details: simulationMode ? 
        'Predictable interaction sequence' : 
        `${behavioralData.clickCount} clicks, ${behavioralData.scrollEvents} scroll events`,
      status: simulationMode ? 'suspicious' : 'normal'
    },
    {
      category: 'Session Behavior',
      icon: Brain,
      score: simulationMode ? 30 : Math.min(100, (behavioralData.sessionDuration / 100)),
      details: simulationMode ? 
        'Automated session patterns detected' : 
        `${Math.round(behavioralData.sessionDuration / 1000)}s session, natural exploration`,
      status: simulationMode ? 'suspicious' : 'normal'
    }
  ];

  return (
    <Card className="mt-6 border-2" style={{ borderColor: result.color.replace('bg-', ''), backgroundColor: '#B8E3E9' }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2" style={{ color: '#0B2E33' }}>
          <result.icon className={`h-6 w-6 ${result.color.replace('bg-', 'text-')}`} />
          Detection Results
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Result */}
        <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#93B1B5' }}>
          <Badge className={`${result.color} text-white text-lg px-4 py-2 mb-3`}>
            {result.status}
          </Badge>
          <div className="space-y-2">
            <div className="text-2xl font-bold" style={{ color: '#0B2E33' }}>
              {(result.confidence * 100).toFixed(1)}% Confidence
            </div>
            <Progress value={result.confidence * 100} className="h-3" />
            <p className="text-sm" style={{ color: '#4F7C82' }}>
              {result.description}
            </p>
          </div>
        </div>

        {/* Detailed Analysis */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold" style={{ color: '#0B2E33' }}>
            Behavioral Analysis Breakdown
          </h3>
          
          {behaviorAnalysis.map((analysis, index) => (
            <Card key={index} style={{ backgroundColor: '#93B1B5' }}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <analysis.icon className="h-4 w-4" style={{ color: '#0B2E33' }} />
                    <span className="font-medium" style={{ color: '#0B2E33' }}>
                      {analysis.category}
                    </span>
                  </div>
                  <Badge 
                    className={analysis.status === 'suspicious' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}
                  >
                    {analysis.status === 'suspicious' ? 'SUSPICIOUS' : 'NORMAL'}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span style={{ color: '#4F7C82' }}>Human-like Score</span>
                    <span style={{ color: '#0B2E33' }}>{analysis.score}/100</span>
                  </div>
                  <Progress 
                    value={analysis.score} 
                    className={`h-2 ${analysis.status === 'suspicious' ? '[&>div]:bg-red-500' : '[&>div]:bg-green-500'}`}
                  />
                  <p className="text-xs" style={{ color: '#4F7C82' }}>
                    {analysis.details}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recommendation */}
        <div className="p-4 rounded-lg" style={{ backgroundColor: '#4F7C82' }}>
          <h4 className="font-semibold text-white mb-2">System Recommendation</h4>
          <p className="text-sm text-white">
            {simulationMode ? 
              '🚫 Block access - Multiple bot indicators detected. Recommend additional verification or blocking.' :
              behavioralData.humanProbability > 0.8 ?
              '✅ Allow access - Strong human behavioral patterns. No additional verification needed.' :
              '⚠️ Request minimal verification - Some unusual patterns detected. Single-click verification recommended.'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
};