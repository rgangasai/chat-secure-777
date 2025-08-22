import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Ban, Eye, MessageCircle, Clock, User } from "lucide-react";

interface ChatMessage {
  id: string;
  user: string;
  message: string;
  timestamp: Date;
  toxicityScore: number;
  room: string;
  status: 'clean' | 'flagged' | 'banned';
}

export const LiveChatMonitor = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      user: 'user123',
      message: 'Hey everyone, how is everyone doing today?',
      timestamp: new Date(Date.now() - 30000),
      toxicityScore: 0.05,
      room: 'general',
      status: 'clean'
    },
    {
      id: '2',
      user: 'player456',
      message: 'This game is absolutely terrible and the developers are idiots',
      timestamp: new Date(Date.now() - 45000),
      toxicityScore: 0.78,
      room: 'gaming',
      status: 'flagged'
    },
    {
      id: '3',
      user: 'moderator1',
      message: 'Please keep the chat respectful everyone',
      timestamp: new Date(Date.now() - 60000),
      toxicityScore: 0.02,
      room: 'gaming',
      status: 'clean'
    },
    {
      id: '4',
      user: 'toxic_user',
      message: '[MESSAGE BLOCKED - High toxicity detected]',
      timestamp: new Date(Date.now() - 90000),
      toxicityScore: 0.95,
      room: 'general',
      status: 'banned'
    }
  ]);

  // Simulate real-time messages
  useEffect(() => {
    const interval = setInterval(() => {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        user: `user${Math.floor(Math.random() * 1000)}`,
        message: Math.random() > 0.7 ? 
          'This is a potentially problematic message that needs review' : 
          'Just a normal chat message here',
        timestamp: new Date(),
        toxicityScore: Math.random() > 0.7 ? Math.random() * 0.4 + 0.6 : Math.random() * 0.3,
        room: ['general', 'gaming', 'tech', 'random'][Math.floor(Math.random() * 4)],
        status: Math.random() > 0.8 ? 'flagged' : 'clean'
      };
      
      setMessages(prev => [newMessage, ...prev].slice(0, 50));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getToxicityColor = (score: number) => {
    if (score < 0.3) return 'text-success';
    if (score < 0.6) return 'text-warning';
    return 'text-destructive';
  };

  const getToxicityBadge = (score: number, status: string) => {
    if (status === 'banned') return <Badge variant="destructive" className="text-xs">BLOCKED</Badge>;
    if (score < 0.3) return <Badge variant="outline" className="text-xs border-success text-success">CLEAN</Badge>;
    if (score < 0.6) return <Badge variant="outline" className="text-xs border-warning text-warning">REVIEW</Badge>;
    return <Badge variant="destructive" className="text-xs">TOXIC</Badge>;
  };

  return (
    <Card className="border-0 shadow-medium">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              <span>Live Chat Monitor</span>
            </CardTitle>
            <CardDescription>Real-time toxicity detection across all chat rooms</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-sm text-muted-foreground">Live</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-4">
            {messages.map((message) => (
              <div 
                key={message.id} 
                className={`p-4 rounded-lg border transition-all duration-300 ${
                  message.status === 'flagged' ? 'border-warning bg-warning/5' :
                  message.status === 'banned' ? 'border-destructive bg-destructive/5' :
                  'border-border bg-card'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium text-sm">{message.user}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">#{message.room}</Badge>
                    {getToxicityBadge(message.toxicityScore, message.status)}
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{message.timestamp.toLocaleTimeString()}</span>
                  </div>
                </div>
                
                <p className="text-sm text-foreground mb-2 leading-relaxed">
                  {message.message}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-muted-foreground">Toxicity Score:</span>
                    <span className={`text-xs font-medium ${getToxicityColor(message.toxicityScore)}`}>
                      {(message.toxicityScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  
                  {message.status === 'flagged' && (
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" className="h-7 text-xs">
                        <Eye className="w-3 h-3 mr-1" />
                        Review
                      </Button>
                      <Button size="sm" variant="destructive" className="h-7 text-xs">
                        <Ban className="w-3 h-3 mr-1" />
                        Block
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};