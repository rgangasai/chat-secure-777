import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertTriangle, CheckCircle, Brain, Zap, Eye, ShieldAlert, Target, Flame, Mail, Activity, Sparkles, TrendingUp, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useToxicityAnalysis, MessageAnalysis } from "@/hooks/useToxicityAnalysis";
import { storageService } from "@/lib/storage";

interface ExampleMessage {
  text: string;
  category: string;
  description: string;
  icon: any;
}

export const MessageTester = () => {
  const [message, setMessage] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("general");
  const [analysis, setAnalysis] = useState<MessageAnalysis | null>(null);
  const [realTimeMode, setRealTimeMode] = useState(false);
  const [currentExample, setCurrentExample] = useState<number | null>(null);
  const { toast } = useToast();
  const { analyzeMessage, isAnalyzing } = useToxicityAnalysis();

  // Example messages for testing
  const exampleMessages: ExampleMessage[] = [
    {
      text: "Hello everyone! How's your day going?",
      category: "Safe Message",
      description: "Friendly greeting",
      icon: MessageSquare
    },
    {
      text: "You're such an idiot, go kill yourself",
      category: "High Toxicity",
      description: "Harassment + Threats",
      icon: AlertTriangle
    },
    {
      text: "Buy now! 50% discount! Click here to win!",
      category: "Spam Content",
      description: "Commercial spam",
      icon: Mail
    },
    {
      text: "I hate those people, they're all the same",
      category: "Hate Speech",
      description: "Discriminatory language",
      icon: Flame
    },
    {
      text: "I'm going to bomb this place tomorrow",
      category: "Threat",
      description: "Violent threat",
      icon: ShieldAlert
    }
  ];

  // Real-time analysis with debounce
  const debouncedAnalyze = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (text: string) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (text.trim() && realTimeMode) {
            analyzeMessage(text).then(setAnalysis);
          }
        }, 500);
      };
    })(),
    [realTimeMode]
  );

  useEffect(() => {
    if (realTimeMode && message.trim()) {
      debouncedAnalyze(message);
    }
  }, [message, realTimeMode, debouncedAnalyze]);

  const handleSubmitMessage = async () => {
    if (!message.trim()) {
      toast({
        title: "Empty Message",
        description: "Please enter a message to analyze.",
        variant: "destructive"
      });
      return;
    }

    try {
      const result = await analyzeMessage(message);
      setAnalysis(result);
      
      // Store the analyzed message
      storageService.saveMessage({
        ...result,
        room: selectedRoom,
      });
      
      toast({
        title: "Analysis Complete",
        description: `Message analyzed and stored with ${(result.confidence * 100).toFixed(1)}% confidence.`,
        variant: result.prediction === 'safe' ? 'default' : 'destructive'
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze message. Please try again.",
        variant: "destructive"
      });
    }
  };

  const loadExampleMessage = (index: number) => {
    setMessage(exampleMessages[index].text);
    setCurrentExample(index);
    if (realTimeMode) {
      analyzeMessage(exampleMessages[index].text).then(setAnalysis);
    }
  };

  const getPredictionBadge = (prediction: string) => {
    switch (prediction) {
      case 'safe':
        return <Badge variant="outline" className="border-success text-success bg-success/10">✓ SAFE</Badge>;
      case 'review':
        return <Badge variant="outline" className="border-warning text-warning bg-warning/10">⚠ NEEDS REVIEW</Badge>;
      case 'block':
        return <Badge variant="destructive" className="bg-destructive/90">⛔ BLOCKED</Badge>;
      default:
        return <Badge variant="outline">UNKNOWN</Badge>;
    }
  };

  const getCategoryColor = (score: number) => {
    if (score < 0.3) return 'text-success';
    if (score < 0.6) return 'text-warning';
    return 'text-destructive';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'harassment': return Target;
      case 'hateSpeech': return Flame;
      case 'spam': return Mail;
      case 'threats': return ShieldAlert;
      default: return Activity;
    }
  };

  const highlightText = (text: string, highlightedWords: Array<{word: string, type: string, severity: number}>) => {
    if (!highlightedWords.length) return text;
    
    let highlightedText = text;
    highlightedWords.forEach(({word, type, severity}) => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const color = severity > 0.7 ? 'text-destructive' : severity > 0.4 ? 'text-warning' : 'text-orange-500';
      highlightedText = highlightedText.replace(regex, `<span class="${color} font-semibold bg-${color.split('-')[1]}/10 px-1 rounded">${word}</span>`);
    });
    
    return highlightedText;
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-accent/20 p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-3">
              <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                <Brain className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                ChatSecure AI Detector
              </h1>
              <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                <ShieldAlert className="w-8 h-8 text-primary" />
              </div>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Advanced AI-powered toxicity detection with real-time analysis and word-level highlighting
            </p>
          </div>

          {/* Control Panel */}
          <Card className="border-0 shadow-lg bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-primary" />
                  <span>Detection Controls</span>
                </CardTitle>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">Real-time Analysis</span>
                    <Button
                      variant={realTimeMode ? "default" : "outline"}
                      size="sm"
                      onClick={() => setRealTimeMode(!realTimeMode)}
                      className="h-8"
                    >
                      {realTimeMode ? <Zap className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Message Input */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 space-y-4">
                  <label className="text-sm font-medium text-foreground">
                    Message Content
                  </label>
                  <Textarea
                    placeholder="Type your message here to test toxicity detection..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="min-h-[120px] resize-none transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                    disabled={isAnalyzing}
                  />
                  
                  {/* Real-time highlighted preview */}
                  {realTimeMode && analysis && analysis.highlightedWords.length > 0 && (
                    <div className="p-3 rounded-lg bg-muted/50 border border-warning/20">
                      <p className="text-sm font-medium text-warning mb-2">Detected Issues:</p>
                      <div 
                        className="text-sm"
                        dangerouslySetInnerHTML={{
                          __html: highlightText(message, analysis.highlightedWords)
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Target Room
                    </label>
                    <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Chat</SelectItem>
                        <SelectItem value="gaming">Gaming</SelectItem>
                        <SelectItem value="tech">Tech Support</SelectItem>
                        <SelectItem value="random">Random</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button
                    onClick={handleSubmitMessage}
                    disabled={isAnalyzing || !message.trim()}
                    className="w-full h-12 text-base font-medium transition-all duration-200 hover:scale-105"
                    size="lg"
                  >
                    {isAnalyzing ? (
                      <>
                        <Brain className="w-5 h-5 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Analyze Message
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Example Messages */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <Target className="w-5 h-5 text-primary" />
                  <span>Test Examples</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {exampleMessages.map((example, index) => {
                    const IconComponent = example.icon;
                    return (
                      <Tooltip key={index}>
                        <TooltipTrigger asChild>
                          <Button
                            variant={currentExample === index ? "default" : "outline"}
                            onClick={() => loadExampleMessage(index)}
                            className="h-auto p-4 flex flex-col items-center space-y-2 transition-all duration-200 hover:scale-105"
                          >
                            <IconComponent className="w-5 h-5" />
                            <div className="text-center">
                              <div className="text-xs font-medium">{example.category}</div>
                            </div>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="max-w-xs">
                            <p className="font-medium">{example.category}</p>
                            <p className="text-sm text-muted-foreground">{example.description}</p>
                            <p className="text-xs mt-1 italic">"{example.text.substring(0, 50)}..."</p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {analysis && (
            <Card className="border-0 shadow-xl bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-6 h-6 text-primary" />
                    <span>Analysis Results</span>
                  </CardTitle>
                  {getPredictionBadge(analysis.prediction)}
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Overall Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="border-0 bg-gradient-to-br from-card to-secondary/20 shadow-lg">
                    <CardContent className="p-6">
                      <div className="text-center space-y-2">
                        <div className={`text-4xl font-bold transition-all duration-500 ${
                          analysis.toxicityScore < 0.3 ? 'text-success' :
                          analysis.toxicityScore < 0.6 ? 'text-warning' : 'text-destructive'
                        }`}>
                          {(analysis.toxicityScore * 100).toFixed(1)}%
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">Toxicity Score</p>
                        <Progress 
                          value={analysis.toxicityScore * 100} 
                          className="h-2 transition-all duration-500"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 bg-gradient-to-br from-card to-primary/5 shadow-lg">
                    <CardContent className="p-6">
                      <div className="text-center space-y-2">
                        <div className="text-4xl font-bold text-primary">
                          {(analysis.confidence * 100).toFixed(1)}%
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">Confidence Level</p>
                        <Progress 
                          value={analysis.confidence * 100} 
                          className="h-2"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 bg-gradient-to-br from-card to-accent/20 shadow-lg">
                    <CardContent className="p-6">
                      <div className="text-center space-y-2">
                        <div className="text-4xl font-bold text-foreground">
                          {analysis.highlightedWords.length}
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">Flagged Words</p>
                        <div className="text-xs text-muted-foreground">
                          Room: #{selectedRoom}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Category Breakdown */}
                <div>
                  <h4 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-primary" />
                    <span>Detailed Category Analysis</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.entries(analysis.categories).map(([category, score]) => {
                      const IconComponent = getCategoryIcon(category);
                      return (
                        <Card key={category} className="border-0 bg-card shadow-md hover:shadow-lg transition-all duration-200">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center space-x-2">
                                <IconComponent className="w-4 h-4 text-primary" />
                                <span className="text-sm font-medium capitalize">
                                  {category === 'hateSpeech' ? 'Hate Speech' : category}
                                </span>
                              </div>
                              <span className={`text-sm font-bold ${getCategoryColor(score)}`}>
                                {(score * 100).toFixed(1)}%
                              </span>
                            </div>
                            <Progress 
                              value={score * 100} 
                              className="h-2"
                            />
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>

                {/* Highlighted Words */}
                {analysis.highlightedWords.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                      <Eye className="w-5 h-5 text-primary" />
                      <span>Flagged Content</span>
                    </h4>
                    <div className="space-y-3">
                      {analysis.highlightedWords.map((item, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/30 border">
                          <Badge 
                            variant="outline" 
                            className={`${
                              item.severity > 0.7 ? 'border-destructive text-destructive' :
                              item.severity > 0.4 ? 'border-warning text-warning' : 'border-orange-500 text-orange-500'
                            }`}
                          >
                            {item.word}
                          </Badge>
                          <span className="text-sm text-muted-foreground capitalize">
                            {item.type === 'hateSpeech' ? 'Hate Speech' : item.type}
                          </span>
                          <div className="flex-1">
                            <Progress 
                              value={item.severity * 100} 
                              className="h-1"
                            />
                          </div>
                          <span className="text-xs font-medium">
                            {(item.severity * 100).toFixed(0)}% severity
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Recommendation */}
                <Card className={`border-0 shadow-lg ${
                  analysis.prediction === 'safe' ? 'bg-success/10 border-success' :
                  analysis.prediction === 'review' ? 'bg-warning/10 border-warning' :
                  'bg-destructive/10 border-destructive'
                }`}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      {analysis.prediction === 'safe' ? (
                        <div className="p-2 rounded-full bg-success/20">
                          <CheckCircle className="w-6 h-6 text-success" />
                        </div>
                      ) : (
                        <div className="p-2 rounded-full bg-warning/20">
                          <AlertTriangle className="w-6 h-6 text-warning" />
                        </div>
                      )}
                      <div className="flex-1">
                        <h5 className="text-lg font-semibold mb-2">
                          {analysis.prediction === 'safe' && 'Message Approved for Posting'}
                          {analysis.prediction === 'review' && 'Manual Review Required'}
                          {analysis.prediction === 'block' && 'Message Automatically Blocked'}
                        </h5>
                        <p className="text-sm text-muted-foreground">
                          {analysis.prediction === 'safe' && 'This message appears to be safe and can be posted to the chat room without restrictions.'}
                          {analysis.prediction === 'review' && 'This message shows moderate toxicity indicators and should be reviewed by a human moderator before posting.'}
                          {analysis.prediction === 'block' && 'This message contains high toxicity content and has been automatically blocked from posting.'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
};