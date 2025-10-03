import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useBehavioralData } from '@/hooks/useBehavioralData';
import { DemoResults } from './DemoResults';
import { Play, MousePointer, Type, Smartphone, AlertTriangle, CheckCircle, RotateCcw } from 'lucide-react';

export const DemoPlayground: React.FC = () => {
  const behavioralData = useBehavioralData();
  const [testInput, setTestInput] = useState('');
  const [testTextarea, setTestTextarea] = useState('');
  const [simulateBotMode, setSimulateBotMode] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [simulationComplete, setSimulationComplete] = useState(false);

  const handleBotSimulation = () => {
    if (simulateBotMode) {
      // End simulation and show results
      setSimulateBotMode(false);
      setSimulationComplete(true);
      setShowResults(true);
    } else {
      // Start simulation
      setSimulateBotMode(true);
      setSimulationComplete(false);
      setShowResults(false);
    }
  };

  const resetDemo = () => {
    setTestInput('');
    setTestTextarea('');
    setSimulateBotMode(false);
    setShowResults(false);
    setSimulationComplete(false);
  };

  // Auto-show results when user has enough interaction data
  useEffect(() => {
    const totalInteractions = behavioralData.mouseData.length + behavioralData.typingData.length + behavioralData.clickCount;
    if (totalInteractions > 20 && !simulateBotMode && !simulationComplete) {
      setShowResults(true);
    }
  }, [behavioralData, simulateBotMode, simulationComplete]);

  const getVerificationStatus = () => {
    if (simulateBotMode) {
      return {
        status: 'BOT MODE ACTIVE',
        color: 'bg-red-500',
        icon: AlertTriangle,
        message: 'Simulating automated bot behavior patterns'
      };
    } else if (behavioralData.confidenceScore > 0.8) {
      return {
        status: 'VERIFIED',
        color: 'bg-green-500',
        icon: CheckCircle,
        message: 'User verified as human - no additional action required'
      };
    } else if (behavioralData.confidenceScore > 0.5) {
      return {
        status: 'ANALYZING',
        color: 'bg-yellow-500',
        icon: Play,
        message: 'Collecting more behavioral data...'
      };
    } else {
      return {
        status: 'CHALLENGE',
        color: 'bg-red-500',
        icon: AlertTriangle,
        message: 'Minimal interaction required for verification'
      };
    }
  };

  const verification = getVerificationStatus();

  return (
    <div className="space-y-6">
      {/* Demo Instructions */}
      <Card style={{ backgroundColor: '#B8E3E9' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2" style={{ color: '#0B2E33' }}>
            <Play className="h-5 w-5" />
            Interactive Demo Playground
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4" style={{ color: '#4F7C82' }}>
            Interact with the elements below to see the passive CAPTCHA system in action. 
            Move your mouse, type in the fields, and watch the real-time analysis. Use the bot simulation to see how the system detects automated behavior.
          </p>
          
          <div className="flex items-center gap-4 mb-4">
            <Badge className={`${verification.color} text-white px-3 py-1`}>
              {verification.status}
            </Badge>
            <span className="text-sm" style={{ color: '#0B2E33' }}>
              {verification.message}
            </span>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleBotSimulation}
              variant={simulateBotMode ? "destructive" : "outline"}
              className="mb-4"
            >
              {simulateBotMode ? 'End Bot Simulation' : 'Simulate Bot Behavior'}
            </Button>
            
            <Button 
              onClick={resetDemo}
              variant="outline"
              className="mb-4"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset Demo
            </Button>
          </div>

          {simulateBotMode && (
            <div className="p-3 rounded-lg bg-red-100 border border-red-300 mb-4">
              <p className="text-sm text-red-800">
                <strong>Bot Simulation Active:</strong> The system is now simulating how it would detect automated bot behavior. 
                Click "End Bot Simulation" to see the detection results.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interactive Elements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card style={{ backgroundColor: '#93B1B5' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: '#0B2E33' }}>
              <Type className="h-4 w-4" />
              Typing Analysis Zone
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium" style={{ color: '#0B2E33' }}>
                Test Input Field
              </label>
              <Input
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="Type here to generate behavioral data..."
                className="mt-1"
                disabled={simulateBotMode}
              />
              <p className="text-xs mt-1" style={{ color: '#4F7C82' }}>
                Keystrokes recorded: {behavioralData.typingData.length}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium" style={{ color: '#0B2E33' }}>
                Extended Text Area
              </label>
              <Textarea
                value={testTextarea}
                onChange={(e) => setTestTextarea(e.target.value)}
                placeholder="Write a longer message to analyze typing patterns, rhythm, and pauses..."
                className="mt-1 min-h-[100px]"
                disabled={simulateBotMode}
              />
            </div>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: '#93B1B5' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: '#0B2E33' }}>
              <MousePointer className="h-4 w-4" />
              Mouse Movement Zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              className="border-2 border-dashed rounded-lg p-8 text-center min-h-[200px] flex flex-col justify-center"
              style={{ borderColor: '#4F7C82', backgroundColor: '#B8E3E9' }}
            >
              <MousePointer className="h-12 w-12 mx-auto mb-4" style={{ color: '#0B2E33' }} />
              <p className="text-lg font-medium mb-2" style={{ color: '#0B2E33' }}>
                Move your mouse in this area
              </p>
              <p className="text-sm" style={{ color: '#4F7C82' }}>
                Tracking velocity, acceleration, and movement patterns
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium" style={{ color: '#0B2E33' }}>Points: </span>
                  <span style={{ color: '#4F7C82' }}>{behavioralData.mouseData.length}</span>
                </div>
                <div>
                  <span className="font-medium" style={{ color: '#0B2E33' }}>Clicks: </span>
                  <span style={{ color: '#4F7C82' }}>{behavioralData.clickCount}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Challenge Fallback */}
      {verification.status === 'CHALLENGE' && !simulateBotMode && (
        <Card className="border-2 border-red-500" style={{ backgroundColor: '#B8E3E9' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Verification Challenge
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4" style={{ color: '#0B2E33' }}>
              Our system needs a bit more confidence. Please click the button below to complete verification.
            </p>
            <Button className="bg-red-500 hover:bg-red-600 text-white">
              Click to Verify Human
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Demo Results */}
      <DemoResults 
        isVisible={showResults}
        behavioralData={behavioralData}
        simulationMode={simulationComplete}
      />
    </div>
  );
};