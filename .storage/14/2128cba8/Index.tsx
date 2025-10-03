import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BehavioralTracker } from '@/components/BehavioralTracker';
import { LiveDashboard } from '@/components/LiveDashboard';
import { DemoPlayground } from '@/components/DemoPlayground';
import { ComparisonView } from '@/components/ComparisonView';
import { AnalyticsPanel } from '@/components/AnalyticsPanel';
import { Shield, Brain, Activity, BarChart3, Play, GitCompare, Sparkles, Zap, Users } from 'lucide-react';

export default function Index() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#B8E3E9' }}>
      {/* Header */}
      <header className="border-b" style={{ backgroundColor: '#0B2E33', borderColor: '#4F7C82' }}>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-white" />
              <div>
                <h1 className="text-2xl font-bold text-white">Passive CAPTCHA System</h1>
                <p className="text-sm" style={{ color: '#93B1B5' }}>
                  Next-Generation Behavioral Authentication
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-500 text-white px-3 py-1">
                <Sparkles className="h-3 w-3 mr-1" />
                Live Demo
              </Badge>
              <Badge variant="outline" className="text-white border-white">
                Hackathon 2025
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5" style={{ backgroundColor: '#93B1B5' }}>
            <TabsTrigger 
              value="overview" 
              className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-gray-900"
            >
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger 
              value="dashboard" 
              className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-gray-900"
            >
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">Live Data</span>
            </TabsTrigger>
            <TabsTrigger 
              value="demo" 
              className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-gray-900"
            >
              <Play className="h-4 w-4" />
              <span className="hidden sm:inline">Demo</span>
            </TabsTrigger>
            <TabsTrigger 
              value="comparison" 
              className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-gray-900"
            >
              <GitCompare className="h-4 w-4" />
              <span className="hidden sm:inline">Compare</span>
            </TabsTrigger>
            <TabsTrigger 
              value="analytics" 
              className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-gray-900"
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card style={{ backgroundColor: '#93B1B5' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2" style={{ color: '#0B2E33' }}>
                  <Shield className="h-6 w-6" />
                  Passive CAPTCHA Refinement System
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-lg" style={{ color: '#0B2E33' }}>
                  Revolutionary security solution that protects against bots while maintaining seamless user experience through advanced behavioral analysis and machine learning.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#B8E3E9' }}>
                    <Brain className="h-8 w-8 mx-auto mb-2" style={{ color: '#0B2E33' }} />
                    <h3 className="font-semibold" style={{ color: '#0B2E33' }}>AI-Powered Detection</h3>
                    <p className="text-sm" style={{ color: '#4F7C82' }}>
                      Advanced ML algorithms analyze behavioral patterns in real-time
                    </p>
                  </div>
                  
                  <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#B8E3E9' }}>
                    <Activity className="h-8 w-8 mx-auto mb-2" style={{ color: '#0B2E33' }} />
                    <h3 className="font-semibold" style={{ color: '#0B2E33' }}>Invisible Protection</h3>
                    <p className="text-sm" style={{ color: '#4F7C82' }}>
                      Zero interruption to legitimate users with continuous monitoring
                    </p>
                  </div>
                  
                  <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#B8E3E9' }}>
                    <Zap className="h-8 w-8 mx-auto mb-2" style={{ color: '#0B2E33' }} />
                    <h3 className="font-semibold" style={{ color: '#0B2E33' }}>Lightning Fast</h3>
                    <p className="text-sm" style={{ color: '#4F7C82' }}>
                      Sub-second response times with 99.97% uptime reliability
                    </p>
                  </div>
                </div>

                <div className="mt-8 p-6 rounded-lg" style={{ backgroundColor: '#4F7C82' }}>
                  <h3 className="text-xl font-semibold text-white mb-4">How It Works</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-white">
                    <div className="text-center">
                      <div className="w-8 h-8 bg-white text-gray-900 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">1</div>
                      <p className="text-sm">Collect behavioral data silently</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-white text-gray-900 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">2</div>
                      <p className="text-sm">Analyze patterns with ML</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-white text-gray-900 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">3</div>
                      <p className="text-sm">Calculate human probability</p>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-white text-gray-900 rounded-full flex items-center justify-center mx-auto mb-2 font-bold">4</div>
                      <p className="text-sm">Grant or challenge access</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <BehavioralTracker />
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <LiveDashboard />
          </TabsContent>

          <TabsContent value="demo" className="space-y-6">
            <DemoPlayground />
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6">
            <ComparisonView />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsPanel />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12" style={{ backgroundColor: '#0B2E33', borderColor: '#4F7C82' }}>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-white" />
              <span className="text-white font-medium">Passive CAPTCHA System</span>
            </div>
            <div className="flex items-center gap-4 text-sm" style={{ color: '#93B1B5' }}>
              <span>Built for Hackathon 2025</span>
              <span>•</span>
              <span>Powered by Advanced ML</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}