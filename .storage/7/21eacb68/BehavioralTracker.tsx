import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useBehavioralData } from '@/hooks/useBehavioralData';
import { Activity, Mouse, Keyboard, Smartphone, Eye } from 'lucide-react';

export const BehavioralTracker: React.FC = () => {
  const behavioralData = useBehavioralData();

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.8) return 'bg-gradient-to-r from-emerald-500 to-teal-600';
    if (confidence > 0.6) return 'bg-gradient-to-r from-yellow-500 to-orange-500';
    return 'bg-gradient-to-r from-red-500 to-pink-500';
  };

  const getHumanProbabilityStatus = (probability: number) => {
    if (probability > 0.8) return { text: 'Human', color: 'bg-emerald-500' };
    if (probability > 0.5) return { text: 'Likely Human', color: 'bg-yellow-500' };
    return { text: 'Suspicious', color: 'bg-red-500' };
  };

  const status = getHumanProbabilityStatus(behavioralData.humanProbability);

  return (
    <div className="space-y-6">
      {/* Main Detection Status */}
      <Card className="border-2" style={{ borderColor: '#4F7C82', backgroundColor: '#B8E3E9' }}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2" style={{ color: '#0B2E33' }}>
              <Activity className="h-5 w-5" />
              Passive CAPTCHA Status
            </CardTitle>
            <Badge className={`${status.color} text-white px-3 py-1`}>
              {status.text}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm" style={{ color: '#0B2E33' }}>
              <span>Human Probability</span>
              <span>{(behavioralData.humanProbability * 100).toFixed(1)}%</span>
            </div>
            <Progress 
              value={behavioralData.humanProbability * 100} 
              className="h-3"
            />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm" style={{ color: '#0B2E33' }}>
              <span>Confidence Score</span>
              <span>{(behavioralData.confidenceScore * 100).toFixed(1)}%</span>
            </div>
            <div className={`h-3 rounded-full ${getConfidenceColor(behavioralData.confidenceScore)}`} 
                 style={{ width: `${behavioralData.confidenceScore * 100}%` }}>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Behavioral Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card style={{ backgroundColor: '#93B1B5' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#0B2E33' }}>
              <Mouse className="h-4 w-4" />
              Mouse Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: '#0B2E33' }}>
              {behavioralData.mouseData.length}
            </div>
            <p className="text-xs" style={{ color: '#4F7C82' }}>
              Movement points tracked
            </p>
            {behavioralData.mouseData.length > 0 && (
              <div className="mt-2 text-xs" style={{ color: '#0B2E33' }}>
                Avg Velocity: {(behavioralData.mouseData.reduce((sum, point) => sum + point.velocity, 0) / behavioralData.mouseData.length).toFixed(0)} px/s
              </div>
            )}
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: '#93B1B5' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#0B2E33' }}>
              <Keyboard className="h-4 w-4" />
              Typing Pattern
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: '#0B2E33' }}>
              {behavioralData.typingData.length}
            </div>
            <p className="text-xs" style={{ color: '#4F7C82' }}>
              Keystrokes recorded
            </p>
            {behavioralData.typingData.length > 1 && (
              <div className="mt-2 text-xs" style={{ color: '#0B2E33' }}>
                Avg Interval: {(behavioralData.typingData.slice(1).reduce((sum, key, i) => sum + (key.timestamp - behavioralData.typingData[i].timestamp), 0) / (behavioralData.typingData.length - 1)).toFixed(0)}ms
              </div>
            )}
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: '#93B1B5' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#0B2E33' }}>
              <Smartphone className="h-4 w-4" />
              Device Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: '#0B2E33' }}>
              {behavioralData.deviceFingerprint.screenWidth}x{behavioralData.deviceFingerprint.screenHeight}
            </div>
            <p className="text-xs" style={{ color: '#4F7C82' }}>
              Screen resolution
            </p>
            <div className="mt-2 text-xs" style={{ color: '#0B2E33' }}>
              {behavioralData.deviceFingerprint.platform}
            </div>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: '#93B1B5' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2" style={{ color: '#0B2E33' }}>
              <Eye className="h-4 w-4" />
              Interactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" style={{ color: '#0B2E33' }}>
              {behavioralData.clickCount + behavioralData.scrollEvents}
            </div>
            <p className="text-xs" style={{ color: '#4F7C82' }}>
              Total interactions
            </p>
            <div className="mt-2 text-xs space-y-1" style={{ color: '#0B2E33' }}>
              <div>Clicks: {behavioralData.clickCount}</div>
              <div>Scrolls: {behavioralData.scrollEvents}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};