import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Shield, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { useBehavioralData } from '@/hooks/useBehavioralData';
import { useSessionAnalytics } from '@/hooks/useSessionAnalytics';

export const AnalyticsPanel: React.FC = () => {
  const behavioralData = useBehavioralData();
  const analytics = useSessionAnalytics(behavioralData);

  const performanceMetrics = [
    {
      title: 'Detection Rate',
      value: analytics.detectionRate,
      target: 95,
      icon: Shield,
      trend: analytics.trends.detectionRate,
      status: analytics.detectionRate >= 95 ? 'excellent' : analytics.detectionRate >= 90 ? 'good' : 'warning'
    },
    {
      title: 'False Positives',
      value: analytics.falsePositives,
      target: 1,
      icon: AlertTriangle,
      trend: analytics.trends.falsePositives,
      status: analytics.falsePositives <= 0.5 ? 'excellent' : analytics.falsePositives <= 1 ? 'good' : 'warning'
    },
    {
      title: 'Response Time',
      value: analytics.responseTime,
      target: 0.2,
      icon: Clock,
      trend: analytics.trends.responseTime,
      status: analytics.responseTime <= 0.1 ? 'excellent' : analytics.responseTime <= 0.2 ? 'good' : 'warning'
    },
    {
      title: 'User Satisfaction',
      value: analytics.userSatisfaction,
      target: 9,
      icon: Users,
      trend: analytics.trends.userSatisfaction,
      status: analytics.userSatisfaction >= 9.5 ? 'excellent' : analytics.userSatisfaction >= 8.5 ? 'good' : 'warning'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'warning': return 'text-yellow-600';
      default: return 'text-red-600';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-500';
      case 'good': return 'bg-blue-500';
      case 'warning': return 'bg-yellow-500';
      default: return 'bg-red-500';
    }
  };

  const getTrendColor = (trend: string) => {
    if (trend.startsWith('+') && (trend.includes('%') || trend.includes('s'))) {
      return trend.includes('Detection') ? 'text-green-600' : 'text-red-600';
    } else if (trend.startsWith('-')) {
      return trend.includes('False') || trend.includes('Response') ? 'text-green-600' : 'text-red-600';
    } else if (trend.startsWith('+') && !trend.includes('%') && !trend.includes('s')) {
      return 'text-green-600';
    }
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {performanceMetrics.map((metric, index) => (
          <Card key={index} style={{ backgroundColor: '#93B1B5' }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between" style={{ color: '#0B2E33' }}>
                <span>{metric.title}</span>
                <metric.icon className="h-4 w-4" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold" style={{ color: '#0B2E33' }}>
                    {metric.title === 'Response Time' ? `${metric.value.toFixed(2)}s` : 
                     metric.title === 'User Satisfaction' ? metric.value.toFixed(1) : `${metric.value.toFixed(1)}%`}
                  </span>
                  <Badge className={`${getStatusBadge(metric.status)} text-white text-xs`}>
                    {metric.status.toUpperCase()}
                  </Badge>
                </div>
                <Progress 
                  value={metric.title === 'User Satisfaction' ? (metric.value / 10) * 100 : 
                         metric.title === 'Response Time' ? Math.max(0, ((metric.target - metric.value) / metric.target) * 100) :
                         metric.title === 'False Positives' ? Math.max(0, ((metric.target - metric.value) / metric.target) * 100) :
                         metric.value} 
                  className="h-2"
                />
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#4F7C82' }}>
                    Target: {metric.title === 'Response Time' ? `${metric.target}s` : 
                            metric.title === 'User Satisfaction' ? metric.target : `${metric.target}%`}
                  </span>
                  <span className={getTrendColor(metric.trend)}>
                    {metric.trend}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card style={{ backgroundColor: '#B8E3E9' }}>
          <CardHeader>
            <CardTitle style={{ color: '#0B2E33' }}>Weekly Threat Detection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#93B1B5" />
                  <XAxis dataKey="name" stroke="#4F7C82" />
                  <YAxis stroke="#4F7C82" />
                  <Bar dataKey="blocked" fill="#0B2E33" name="Blocked" />
                  <Bar dataKey="allowed" fill="#4F7C82" name="Allowed" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: '#B8E3E9' }}>
          <CardHeader>
            <CardTitle style={{ color: '#0B2E33' }}>Threat Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.threatCategories}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {analytics.threatCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Status */}
      <Card style={{ backgroundColor: '#93B1B5' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2" style={{ color: '#0B2E33' }}>
            <TrendingUp className="h-5 w-5" />
            System Health & Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
              <h3 className="font-semibold" style={{ color: '#0B2E33' }}>System Status</h3>
              <p className="text-sm" style={{ color: '#4F7C82' }}>All systems operational</p>
              <Badge className="bg-green-500 text-white mt-2">HEALTHY</Badge>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold mb-2" style={{ color: '#0B2E33' }}>99.97%</div>
              <h3 className="font-semibold" style={{ color: '#0B2E33' }}>Uptime</h3>
              <p className="text-sm" style={{ color: '#4F7C82' }}>Last 30 days</p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold mb-2" style={{ color: '#0B2E33' }}>
                {analytics.requestsProcessed.toLocaleString()}
              </div>
              <h3 className="font-semibold" style={{ color: '#0B2E33' }}>Requests Processed</h3>
              <p className="text-sm" style={{ color: '#4F7C82' }}>This session</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};