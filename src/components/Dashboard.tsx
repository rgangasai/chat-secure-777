import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Shield, Eye, Ban, CheckCircle, Clock, Users, MessageSquare } from "lucide-react";
import { LiveChatMonitor } from "./LiveChatMonitor";
import { ToxicityStats } from "./ToxicityStats";
import { MessageReview } from "./MessageReview";
import { MessageTester } from "./MessageTester";
import { MessageHistory } from "./MessageHistory";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { storageService } from "@/lib/storage";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalMessages: 15247,
    flaggedMessages: 342,
    toxicityRate: 2.24,
    activeRooms: 28,
    moderatorsOnline: 12
  });

  // Update stats from stored data
  useEffect(() => {
    const updateStats = () => {
      const storedStats = storageService.getStats();
      if (storedStats.total > 0) {
        setStats(prev => ({
          ...prev,
          totalMessages: prev.totalMessages + storedStats.total,
          flaggedMessages: prev.flaggedMessages + storedStats.flagged,
          toxicityRate: Number(storedStats.toxicityRate.toFixed(2)),
        }));
      }
    };
    
    updateStats();
    const interval = setInterval(updateStats, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary-glow">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">ChatSecure</h1>
                <p className="text-sm text-muted-foreground">Toxicity Detection & Moderation Platform</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="text-success border-success">
                <div className="w-2 h-2 bg-success rounded-full mr-2 animate-pulse"></div>
                System Online
              </Badge>
              <div className="text-right">
                <p className="text-sm font-medium">Admin Panel</p>
                <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleTimeString()}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <div className="container mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="border-0 shadow-glow bg-gradient-to-br from-card to-secondary hover:shadow-glow-lg transition-all duration-300 hover:scale-105 animate-fade-in">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <MessageSquare className="w-5 h-5 text-primary animate-pulse-glow" />
                <Badge variant="secondary" className="text-xs">24h</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.totalMessages.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total Messages</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-glow bg-gradient-to-br from-card to-warning/10 hover:shadow-neon transition-all duration-300 hover:scale-105 animate-fade-in">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <AlertTriangle className="w-5 h-5 text-warning animate-float" />
                <Badge variant="outline" className="text-xs border-warning text-warning animate-pulse">Alert</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">{stats.flaggedMessages}</div>
              <p className="text-xs text-muted-foreground">Flagged Messages</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-glow bg-gradient-to-br from-card to-destructive/10 hover:shadow-glow-lg transition-all duration-300 hover:scale-105 animate-fade-in">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Ban className="w-5 h-5 text-destructive animate-pulse-glow" />
                <Badge variant="outline" className="text-xs border-destructive text-destructive">Rate</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.toxicityRate}%</div>
              <p className="text-xs text-muted-foreground">Toxicity Rate</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-glow bg-gradient-to-br from-card to-primary/10 hover:shadow-glow-lg transition-all duration-300 hover:scale-105 animate-fade-in">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Users className="w-5 h-5 text-primary animate-float" />
                <Badge variant="outline" className="text-xs border-primary text-primary animate-pulse">Live</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{stats.activeRooms}</div>
              <p className="text-xs text-muted-foreground">Active Rooms</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-glow bg-gradient-to-br from-card to-success/10 hover:shadow-glow-lg transition-all duration-300 hover:scale-105 animate-fade-in">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Eye className="w-5 h-5 text-success animate-pulse-glow" />
                <Badge variant="outline" className="text-xs border-success text-success animate-pulse">Online</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{stats.moderatorsOnline}</div>
              <p className="text-xs text-muted-foreground">Moderators</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Live Chat Monitor */}
          <div className="lg:col-span-2">
            <LiveChatMonitor />
          </div>
          
          {/* Toxicity Analytics */}
          <div>
            <ToxicityStats />
          </div>
        </div>

        {/* Tabbed Interface for Message Features */}
        <div className="mt-8">
          <Tabs defaultValue="tester" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="tester" className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4" />
                <span>Test Messages</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span>History</span>
              </TabsTrigger>
              <TabsTrigger value="review" className="flex items-center space-x-2">
                <Eye className="w-4 h-4" />
                <span>Review Queue</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="tester">
              <MessageTester />
            </TabsContent>
            
            <TabsContent value="history">
              <MessageHistory />
            </TabsContent>
            
            <TabsContent value="review">
              <MessageReview />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;