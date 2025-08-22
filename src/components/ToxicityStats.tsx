import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, BarChart3, AlertTriangle, Shield, Target } from "lucide-react";

export const ToxicityStats = () => {
  const stats = [
    {
      category: "Harassment",
      percentage: 45,
      trend: "up",
      count: 154,
      color: "text-destructive"
    },
    {
      category: "Hate Speech",
      percentage: 23,
      trend: "down",
      count: 78,
      color: "text-warning"
    },
    {
      category: "Spam",
      percentage: 18,
      trend: "down",
      count: 62,
      color: "text-primary"
    },
    {
      category: "Threats",
      percentage: 14,
      trend: "up",
      count: 48,
      color: "text-destructive"
    }
  ];

  const roomStats = [
    { name: "Gaming", toxicity: 12.4, trend: "up", messages: 3240 },
    { name: "General", toxicity: 5.2, trend: "down", messages: 5680 },
    { name: "Tech", toxicity: 2.1, trend: "down", messages: 1890 },
    { name: "Random", toxicity: 8.7, trend: "up", messages: 2140 }
  ];

  return (
    <div className="space-y-6">
      {/* Overall Toxicity Trends */}
      <Card className="border-0 shadow-medium">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <span>Toxicity Breakdown</span>
          </CardTitle>
          <CardDescription>Last 24 hours - Category distribution</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {stats.map((stat, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">{stat.category}</span>
                  <Badge variant="outline" className="text-xs">
                    {stat.count}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  {stat.trend === "up" ? (
                    <TrendingUp className="w-4 h-4 text-destructive" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-success" />
                  )}
                  <span className={`text-sm font-medium ${stat.color}`}>
                    {stat.percentage}%
                  </span>
                </div>
              </div>
              <Progress 
                value={stat.percentage} 
                className="h-2" 
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Room Performance */}
      <Card className="border-0 shadow-medium">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-primary" />
            <span>Room Analysis</span>
          </CardTitle>
          <CardDescription>Toxicity rates by chat room</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {roomStats.map((room, index) => (
            <div key={index} className="p-3 rounded-lg border bg-secondary/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-sm">#{room.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {room.messages.toLocaleString()} msgs
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  {room.trend === "up" ? (
                    <TrendingUp className="w-3 h-3 text-destructive" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-success" />
                  )}
                  <span className={`text-sm font-medium ${
                    room.toxicity > 10 ? 'text-destructive' : 
                    room.toxicity > 5 ? 'text-warning' : 'text-success'
                  }`}>
                    {room.toxicity}%
                  </span>
                </div>
              </div>
              <Progress 
                value={room.toxicity} 
                className="h-1.5" 
                max={15}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="border-0 shadow-medium bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-primary" />
            <span>System Health</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-2 rounded border bg-card">
            <span className="text-sm">ML Model Accuracy</span>
            <Badge variant="outline" className="border-success text-success">94.2%</Badge>
          </div>
          <div className="flex items-center justify-between p-2 rounded border bg-card">
            <span className="text-sm">Processing Speed</span>
            <Badge variant="outline" className="border-primary text-primary">127ms avg</Badge>
          </div>
          <div className="flex items-center justify-between p-2 rounded border bg-card">
            <span className="text-sm">False Positives</span>
            <Badge variant="outline" className="border-warning text-warning">2.8%</Badge>
          </div>
          <div className="flex items-center justify-between p-2 rounded border bg-card">
            <span className="text-sm">Coverage</span>
            <Badge variant="outline" className="border-success text-success">98.9%</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};