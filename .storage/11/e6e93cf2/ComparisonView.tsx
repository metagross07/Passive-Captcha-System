import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Users, Shield, Zap } from 'lucide-react';

export const ComparisonView: React.FC = () => {
  const comparisons = [
    {
      feature: 'User Experience',
      traditional: { score: 3, text: 'Disruptive puzzles', icon: XCircle, color: 'text-red-500' },
      passive: { score: 9, text: 'Seamless interaction', icon: CheckCircle, color: 'text-green-500' }
    },
    {
      feature: 'Security Level',
      traditional: { score: 7, text: 'Moderate protection', icon: Shield, color: 'text-yellow-500' },
      passive: { score: 9, text: 'Advanced ML detection', icon: Shield, color: 'text-green-500' }
    },
    {
      feature: 'Response Time',
      traditional: { score: 4, text: '5-15 seconds', icon: Clock, color: 'text-red-500' },
      passive: { score: 10, text: '< 0.2 seconds', icon: Zap, color: 'text-green-500' }
    },
    {
      feature: 'Accessibility',
      traditional: { score: 5, text: 'Vision/motor barriers', icon: Users, color: 'text-yellow-500' },
      passive: { score: 10, text: 'Universal access', icon: Users, color: 'text-green-500' }
    },
    {
      feature: 'Bot Detection',
      traditional: { score: 6, text: 'Pattern-based', icon: Shield, color: 'text-yellow-500' },
      passive: { score: 9, text: 'Behavioral analysis', icon: Shield, color: 'text-green-500' }
    },
    {
      feature: 'Implementation',
      traditional: { score: 8, text: 'Simple integration', icon: CheckCircle, color: 'text-green-500' },
      passive: { score: 7, text: 'ML infrastructure', icon: Clock, color: 'text-yellow-500' }
    }
  ];

  return (
    <div className="space-y-6">
      <Card style={{ backgroundColor: '#B8E3E9' }}>
        <CardHeader>
          <CardTitle style={{ color: '#0B2E33' }}>
            Traditional vs Passive CAPTCHA Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p style={{ color: '#4F7C82' }}>
            See how our passive CAPTCHA system compares to traditional puzzle-based solutions across key metrics.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {comparisons.map((comparison, index) => (
          <Card key={index} style={{ backgroundColor: '#93B1B5' }}>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="text-center md:text-left">
                  <h3 className="font-semibold text-lg" style={{ color: '#0B2E33' }}>
                    {comparison.feature}
                  </h3>
                </div>
                
                <div className="text-center">
                  <div className="mb-2">
                    <Badge variant="outline" className="mb-2">Traditional CAPTCHA</Badge>
                    <div className="flex items-center justify-center gap-2">
                      <comparison.traditional.icon className={`h-4 w-4 ${comparison.traditional.color}`} />
                      <span className="text-sm" style={{ color: '#0B2E33' }}>
                        {comparison.traditional.text}
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="flex justify-center">
                        {[...Array(10)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 mx-0.5 rounded-full ${
                              i < comparison.traditional.score ? 'bg-gray-400' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <div className="mb-2">
                    <Badge className="mb-2" style={{ backgroundColor: '#4F7C82' }}>Passive CAPTCHA</Badge>
                    <div className="flex items-center justify-center gap-2">
                      <comparison.passive.icon className={`h-4 w-4 ${comparison.passive.color}`} />
                      <span className="text-sm" style={{ color: '#0B2E33' }}>
                        {comparison.passive.text}
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="flex justify-center">
                        {[...Array(10)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 mx-0.5 rounded-full ${
                              i < comparison.passive.score ? 'bg-teal-500' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-2 border-red-200" style={{ backgroundColor: '#B8E3E9' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <XCircle className="h-5 w-5" />
              Traditional CAPTCHA Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm" style={{ color: '#0B2E33' }}>
              <li>• Interrupts user workflow</li>
              <li>• Accessibility barriers</li>
              <li>• Frustrating user experience</li>
              <li>• Can be solved by advanced bots</li>
              <li>• Time-consuming verification</li>
              <li>• Mobile usability issues</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-2 border-green-200" style={{ backgroundColor: '#B8E3E9' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              Passive CAPTCHA Benefits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm" style={{ color: '#0B2E33' }}>
              <li>• Invisible to legitimate users</li>
              <li>• Universal accessibility</li>
              <li>• Continuous protection</li>
              <li>• Advanced behavioral analysis</li>
              <li>• Real-time threat detection</li>
              <li>• Seamless user experience</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};