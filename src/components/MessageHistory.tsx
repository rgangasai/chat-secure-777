import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Trash2, History, AlertTriangle, CheckCircle, Ban } from "lucide-react";
import { storageService, AnalyzedMessage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

export const MessageHistory = () => {
  const [messages, setMessages] = useState<AnalyzedMessage[]>([]);
  const [filter, setFilter] = useState<'all' | 'safe' | 'review' | 'block'>('all');
  const { toast } = useToast();

  useEffect(() => {
    loadMessages();
  }, [filter]);

  const loadMessages = () => {
    if (filter === 'all') {
      setMessages(storageService.getMessages());
    } else {
      setMessages(storageService.getFilteredMessages({ prediction: filter }));
    }
  };

  const handleDelete = (id: string) => {
    storageService.deleteMessage(id);
    loadMessages();
    toast({
      title: "Message Deleted",
      description: "The analyzed message has been removed from history.",
    });
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all message history?')) {
      storageService.clearMessages();
      loadMessages();
      toast({
        title: "History Cleared",
        description: "All analyzed messages have been removed.",
      });
    }
  };

  const getPredictionBadge = (prediction: string) => {
    switch (prediction) {
      case 'safe':
        return <Badge variant="outline" className="border-success text-success">SAFE</Badge>;
      case 'review':
        return <Badge variant="outline" className="border-warning text-warning">REVIEW</Badge>;
      case 'block':
        return <Badge variant="destructive">BLOCKED</Badge>;
      default:
        return <Badge variant="outline">UNKNOWN</Badge>;
    }
  };

  const getToxicityColor = (score: number) => {
    if (score < 0.3) return 'text-success';
    if (score < 0.6) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <Card className="border-0 shadow-medium">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <History className="w-5 h-5 text-primary" />
              <span>Analysis History</span>
            </CardTitle>
            <CardDescription>View all previously analyzed messages</CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleClearAll}
            disabled={messages.length === 0}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="all">All ({storageService.getMessages().length})</TabsTrigger>
            <TabsTrigger value="safe">
              <CheckCircle className="w-4 h-4 mr-1" />
              Safe
            </TabsTrigger>
            <TabsTrigger value="review">
              <AlertTriangle className="w-4 h-4 mr-1" />
              Review
            </TabsTrigger>
            <TabsTrigger value="block">
              <Ban className="w-4 h-4 mr-1" />
              Blocked
            </TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-0">
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {messages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No messages found</p>
                    <p className="text-sm">Analyzed messages will appear here</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div 
                      key={msg.id}
                      className={`p-4 rounded-lg border transition-all ${
                        msg.prediction === 'block' ? 'border-destructive bg-destructive/5' :
                        msg.prediction === 'review' ? 'border-warning bg-warning/5' :
                        'border-border bg-card'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getPredictionBadge(msg.prediction)}
                          <Badge variant="outline" className="text-xs">#{msg.room}</Badge>
                          <span className={`text-sm font-medium ${getToxicityColor(msg.toxicityScore)}`}>
                            {(msg.toxicityScore * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(msg.timestamp).toLocaleString()}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(msg.id)}
                            className="h-6 w-6 p-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      
                      <p className="text-sm text-foreground mb-2 line-clamp-2">
                        {msg.message}
                      </p>
                      
                      {msg.highlightedWords.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {msg.highlightedWords.slice(0, 5).map((word, idx) => (
                            <Badge 
                              key={idx}
                              variant="outline" 
                              className={`text-xs ${
                                word.severity > 0.7 ? 'border-destructive text-destructive' :
                                word.severity > 0.4 ? 'border-warning text-warning' : 
                                'border-orange-500 text-orange-500'
                              }`}
                            >
                              {word.word}
                            </Badge>
                          ))}
                          {msg.highlightedWords.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              +{msg.highlightedWords.length - 5} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
