import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, CheckCircle, Ban, Eye, Clock, User, MessageSquare, Filter } from "lucide-react";

interface ReviewMessage {
  id: string;
  user: string;
  message: string;
  timestamp: Date;
  toxicityScore: number;
  room: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'approved' | 'banned';
}

export const MessageReview = () => {
  const [messages, setMessages] = useState<ReviewMessage[]>([
    {
      id: '1',
      user: 'angry_gamer99',
      message: 'This game is completely broken and the devs are morons who don\'t know what they\'re doing',
      timestamp: new Date(Date.now() - 300000),
      toxicityScore: 0.72,
      room: 'gaming',
      category: 'Harassment',
      priority: 'high',
      status: 'pending'
    },
    {
      id: '2',
      user: 'player123',
      message: 'Why are people so stupid in this chat? Can\'t anyone have a normal conversation?',
      timestamp: new Date(Date.now() - 600000),
      toxicityScore: 0.58,
      room: 'general',
      category: 'Mild Toxicity',
      priority: 'medium',
      status: 'pending'
    },
    {
      id: '3',
      user: 'toxic_user_old',
      message: 'I hate everyone in this server and hope they all get banned',
      timestamp: new Date(Date.now() - 900000),
      toxicityScore: 0.89,
      room: 'general',
      category: 'Hate Speech',
      priority: 'high',
      status: 'banned'
    },
    {
      id: '4',
      user: 'confused_user',
      message: 'This is confusing, why can\'t I figure this out? Am I just dumb?',
      timestamp: new Date(Date.now() - 1200000),
      toxicityScore: 0.45,
      room: 'tech',
      category: 'False Positive',
      priority: 'low',
      status: 'approved'
    }
  ]);

  const handleAction = (messageId: string, action: 'approve' | 'ban') => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, status: action === 'approve' ? 'approved' : 'banned' }
        : msg
    ));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-destructive border-destructive';
      case 'medium': return 'text-warning border-warning';
      case 'low': return 'text-primary border-primary';
      default: return 'text-muted-foreground border-muted';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="border-warning text-warning">Pending Review</Badge>;
      case 'approved': return <Badge variant="outline" className="border-success text-success">Approved</Badge>;
      case 'banned': return <Badge variant="destructive">Banned</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const pendingMessages = messages.filter(msg => msg.status === 'pending');
  const reviewedMessages = messages.filter(msg => msg.status !== 'pending');

  return (
    <Card className="border-0 shadow-medium">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              <span>Message Review Queue</span>
            </CardTitle>
            <CardDescription>Review flagged messages and take moderation actions</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="border-warning text-warning">
              {pendingMessages.length} Pending
            </Badge>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending" className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Pending ({pendingMessages.length})</span>
            </TabsTrigger>
            <TabsTrigger value="reviewed" className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>Reviewed ({reviewedMessages.length})</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="pending" className="mt-6">
            <ScrollArea className="h-80">
              <div className="space-y-4">
                {pendingMessages.map((message) => (
                  <div key={message.id} className="p-4 rounded-lg border border-warning bg-warning/5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{message.user}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">#{message.room}</Badge>
                        <Badge variant="outline" className={`text-xs ${getPriorityColor(message.priority)}`}>
                          {message.priority.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{message.timestamp.toLocaleTimeString()}</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-foreground mb-3 p-3 bg-card rounded border">
                      {message.message}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-muted-foreground">Toxicity:</span>
                          <span className="text-xs font-medium text-destructive">
                            {(message.toxicityScore * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-muted-foreground">Category:</span>
                          <span className="text-xs font-medium">{message.category}</span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-8 text-xs"
                          onClick={() => handleAction(message.id, 'approve')}
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          className="h-8 text-xs"
                          onClick={() => handleAction(message.id, 'ban')}
                        >
                          <Ban className="w-3 h-3 mr-1" />
                          Ban User
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {pendingMessages.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="w-12 h-12 mx-auto mb-3 text-success" />
                    <p>No pending messages to review!</p>
                    <p className="text-sm">All flagged content has been processed.</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>
          
          <TabsContent value="reviewed" className="mt-6">
            <ScrollArea className="h-80">
              <div className="space-y-3">
                {reviewedMessages.map((message) => (
                  <div key={message.id} className={`p-3 rounded-lg border ${
                    message.status === 'approved' ? 'border-success bg-success/5' : 'border-destructive bg-destructive/5'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-sm">{message.user}</span>
                        <Badge variant="outline" className="text-xs">#{message.room}</Badge>
                        {getStatusBadge(message.status)}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{message.message}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};