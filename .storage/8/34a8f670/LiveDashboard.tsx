import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBehavioralData } from '@/hooks/useBehavioralData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Shield, Zap, Target } from 'lucide-react';

export const LiveDashboard: React.FC = () => {
  const behavioralData = useBehavioralData();
  const [velocityHistory, setVelocityHistory] = useState<Array<{ time: number; velocity: number; probability: number }>>([]);

  useEffect(() => {
    if (behavioralData.mouseData.length > 0) {
      const latest = behavioralData.mouseData[behavioralData.mouseData.length - 1];
      setVelocityHistory(prev => [
        ...prev.slice(-19), // Keep last 19 points
        {
          time: Date.now(),
          velocity: latest.velocity,
          probability: behavioralData.humanProbability * 100
        }
      ]);
    }
  }, [behavioralData.mouseData, behavioralData.humanProbability]);

  const stats = [
    {
      title: 'Detection Accuracy',
      value: '94.7%',
      change: '+2.3%',
      icon: Target,
      color: '#4F7C82'
    },
    {
      title: 'Response Time',
      value: '0.12s',
      change: '-0.05s',
      icon: Zap,
      color: '#93B1B5'
    },
    {
      title: 'Threats Blocked',
      value: '1,247',
      change: '+89',
      icon: Shield,
      color: '#0B2E33'
    },
    {
      title: 'User Experience',
      value: '9.8/10',
      change: '+0.2',
      icon: TrendingUp,
      color: '#B8E3E9'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="relative overflow-hidden" style={{ backgroundColor: stat.color === '#B8E3E9' ? '#B8E3E9' : '#93B1B5' }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between" style={{ color: '#0B2E33' }}>
                <span>{stat.title}</span>
                <stat.icon className="h-4 w-4" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" style={{ color: '#0B2E33' }}>
                {stat.value}
              </div>
              <p className="text-xs flex items-center gap-1" style={{ color: '#4F7C82' }}>
                <span className={stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}>
                  {stat.change}
                </span>
                from last hour
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Real-time Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card style={{ backgroundColor: '#B8E3E9' }}>
          <CardHeader>
            <CardTitle style={{ color: '#0B2E33' }}>Mouse Velocity Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={velocityHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#93B1B5" />
                  <XAxis 
                    dataKey="time" 
                    tickFormatter={(time) => new Date(time).toLocaleTimeString().slice(-8, -3)}
                    stroke="#4F7C82"
                  />
                  <YAxis stroke="#4F7C82" />
                  <Line 
                    type="monotone" 
                    dataKey="velocity" 
                    stroke="#0B2E33" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: '#B8E3E9' }}>
          <CardHeader>
            <CardTitle style={{ color: '#0B2E33' }}>Human Probability Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={velocityHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#93B1B5" />
                  <XAxis 
                    dataKey="time" 
                    tickFormatter={(time) => new Date(time).toLocaleTimeString().slice(-8, -3)}
                    stroke="#4F7C82"
                  />
                  <YAxis domain={[0, 100]} stroke="#4F7C82" />
                  <Area 
                    type="monotone" 
                    dataKey="probability" 
                    stroke="#4F7C82" 
                    fill="#4F7C82"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detection Algorithm Status */}
      <Card style={{ backgroundColor: '#93B1B5' }}>
        <CardHeader>
          <CardTitle style={{ color: '#0B2E33' }}>ML Detection Engine Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: '#0B2E33' }}>
                {behavioralData.mouseData.length + behavioralData.typingData.length}
              </div>
              <p className="text-sm" style={{ color: '#4F7C82' }}>Data Points Analyzed</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: '#0B2E33' }}>
                {Math.round(behavioralData.sessionDuration / 1000)}s
              </div>
              <p className="text-sm" style={{ color: '#4F7C82' }}>Session Duration</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: '#0B2E33' }}>
                {behavioralData.confidenceScore > 0.8 ? 'HIGH' : behavioralData.confidenceScore > 0.5 ? 'MEDIUM' : 'LOW'}
              </div>
              <p className="text-sm" style={{ color: '#4F7C82' }}>Confidence Level</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};