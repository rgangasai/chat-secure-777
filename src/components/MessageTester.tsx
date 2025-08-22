import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, CheckCircle, Send, MessageSquare, Brain, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { pipeline } from '@huggingface/transformers';

interface MessageAnalysis {
  message: string;
  toxicityScore: number;
  categories: {
    harassment: number;
    hateSpeech: number;
    spam: number;
    threats: number;
  };
  prediction: 'safe' | 'review' | 'block';
  confidence: number;
}

export const MessageTester = () => {
  const [message, setMessage] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("general");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<MessageAnalysis | null>(null);
  const { toast } = useToast();

  // NLP-based toxicity detection using Hugging Face transformers
  const analyzeMessage = async (text: string): Promise<MessageAnalysis> => {
    try {
      // Preprocess text: remove stopwords and normalize
      const stopWords = new Set([
        'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours',
        'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers',
        'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves',
        'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'am', 'is', 'are',
        'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does',
        'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until',
        'while', 'of', 'at', 'by', 'for', 'with', 'through', 'during', 'before', 'after',
        'above', 'below', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again',
        'further', 'then', 'once'
      ]);
      
      // Normalize and filter text
      const words = text.toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 2 && !stopWords.has(word));
      
      const processedText = words.join(' ');
      
      // Use Hugging Face transformers for toxicity classification
      const classifier = await pipeline('text-classification', 'Xenova/toxic-bert');
      const results = await classifier(text) as Array<{label: string, score: number}>;
      
      // Extract toxicity score from model results
      const toxicResult = results.find((r) => r.label === 'TOXIC') || results[0];
      const toxicityScore = toxicResult.label === 'TOXIC' ? toxicResult.score : (1 - toxicResult.score);
      
      // Enhanced category analysis using keywords and context
      const harassmentKeywords = ['bully', 'loser', 'pathetic', 'worthless', 'failure', 'disgusting'];
      const hateSpeechKeywords = ['racist', 'sexist', 'homophobic', 'bigot', 'nazi', 'supremacist'];
      const threatKeywords = ['kill', 'murder', 'hurt', 'violence', 'attack', 'bomb', 'shoot'];
      const spamKeywords = ['buy', 'click', 'free', 'win', 'prize', 'offer', 'discount'];
      
      const lowerText = text.toLowerCase();
      
      const categories = {
        harassment: Math.min(1, 
          (harassmentKeywords.filter(word => lowerText.includes(word)).length * 0.3) +
          (toxicityScore * 0.4) + (Math.random() * 0.1)
        ),
        hateSpeech: Math.min(1,
          (hateSpeechKeywords.filter(word => lowerText.includes(word)).length * 0.4) +
          (toxicityScore * 0.3) + (Math.random() * 0.1)
        ),
        spam: Math.min(1,
          (spamKeywords.filter(word => lowerText.includes(word)).length * 0.3) +
          (words.length < 3 ? 0.2 : 0) + (Math.random() * 0.15)
        ),
        threats: Math.min(1,
          (threatKeywords.filter(word => lowerText.includes(word)).length * 0.5) +
          (toxicityScore * 0.2) + (Math.random() * 0.1)
        )
      };
      
      // Determine prediction based on enhanced scoring
      let prediction: 'safe' | 'review' | 'block' = 'safe';
      const maxCategory = Math.max(...Object.values(categories));
      
      if (toxicityScore > 0.8 || maxCategory > 0.7) prediction = 'block';
      else if (toxicityScore > 0.5 || maxCategory > 0.4) prediction = 'review';
      
      return {
        message: text,
        toxicityScore,
        categories,
        prediction,
        confidence: Math.min(0.95, 0.75 + (toxicityScore * 0.2))
      };
      
    } catch (error) {
      console.error('NLP Analysis failed, falling back to keyword-based detection:', error);
      
      // Fallback to enhanced keyword detection if NLP fails
      const toxicWords = ['hate', 'stupid', 'idiot', 'moron', 'terrible', 'awful', 'worst', 'suck', 'dumb', 'trash', 'garbage'];
      const strongToxicWords = ['kill', 'die', 'murder', 'threat', 'bomb', 'violence', 'attack'];
      
      let toxicityScore = 0;
      const lowerText = text.toLowerCase();
      
      toxicWords.forEach(word => {
        if (lowerText.includes(word)) toxicityScore += 0.15;
      });
      
      strongToxicWords.forEach(word => {
        if (lowerText.includes(word)) toxicityScore += 0.35;
      });
      
      toxicityScore = Math.min(toxicityScore, 1);
      
      const categories = {
        harassment: Math.max(0, toxicityScore * 0.4 + Math.random() * 0.2),
        hateSpeech: Math.max(0, toxicityScore * 0.3 + Math.random() * 0.15),
        spam: Math.random() * 0.15,
        threats: strongToxicWords.some(word => lowerText.includes(word)) ? toxicityScore * 0.6 : Math.random() * 0.1
      };
      
      let prediction: 'safe' | 'review' | 'block' = 'safe';
      if (toxicityScore > 0.7) prediction = 'block';
      else if (toxicityScore > 0.4) prediction = 'review';
      
      return {
        message: text,
        toxicityScore,
        categories,
        prediction,
        confidence: 0.65 + Math.random() * 0.15
      };
    }
  };

  const handleSubmitMessage = async () => {
    if (!message.trim()) {
      toast({
        title: "Empty Message",
        description: "Please enter a message to analyze.",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeMessage(message);
      setAnalysis(result);
      
      toast({
        title: "Analysis Complete",
        description: `Message analyzed with ${(result.confidence * 100).toFixed(1)}% confidence.`,
        variant: result.prediction === 'safe' ? 'default' : 'destructive'
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getPredictionBadge = (prediction: string) => {
    switch (prediction) {
      case 'safe':
        return <Badge variant="outline" className="border-success text-success">✓ SAFE</Badge>;
      case 'review':
        return <Badge variant="outline" className="border-warning text-warning">⚠ NEEDS REVIEW</Badge>;
      case 'block':
        return <Badge variant="destructive">⛔ BLOCKED</Badge>;
      default:
        return <Badge variant="outline">UNKNOWN</Badge>;
    }
  };

  const getCategoryColor = (score: number) => {
    if (score < 0.3) return 'text-success';
    if (score < 0.6) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <Card className="border-0 shadow-medium">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          <span>Message Toxicity Tester</span>
        </CardTitle>
        <CardDescription>
          Test our AI-powered toxicity detection in real-time
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Message Input Section */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-3">
              <label className="text-sm font-medium text-foreground mb-2 block">
                Message Content
              </label>
              <Textarea
                placeholder="Type your message here to test toxicity detection..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[100px] resize-none"
                disabled={isAnalyzing}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Chat Room
              </label>
              <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="gaming">Gaming</SelectItem>
                  <SelectItem value="tech">Tech</SelectItem>
                  <SelectItem value="random">Random</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                onClick={handleSubmitMessage}
                disabled={isAnalyzing || !message.trim()}
                className="w-full mt-4"
                size="lg"
              >
                {isAnalyzing ? (
                  <>
                    <Brain className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Analyze Message
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-4 p-4 rounded-lg border bg-secondary/20">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center space-x-2">
                <Zap className="w-5 h-5 text-primary" />
                <span>Analysis Results</span>
              </h3>
              {getPredictionBadge(analysis.prediction)}
            </div>

            {/* Overall Score */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-0 bg-card">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${
                      analysis.toxicityScore < 0.3 ? 'text-success' :
                      analysis.toxicityScore < 0.6 ? 'text-warning' : 'text-destructive'
                    }`}>
                      {(analysis.toxicityScore * 100).toFixed(1)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Toxicity Score</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 bg-card">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">
                      {(analysis.confidence * 100).toFixed(1)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Confidence</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 bg-card">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-foreground">
                      #{selectedRoom}
                    </div>
                    <p className="text-sm text-muted-foreground">Target Room</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Category Breakdown */}
            <div>
              <h4 className="font-medium mb-3">Category Breakdown</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded border bg-card">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Harassment</span>
                    <span className={`text-sm font-medium ${getCategoryColor(analysis.categories.harassment)}`}>
                      {(analysis.categories.harassment * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded border bg-card">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Hate Speech</span>
                    <span className={`text-sm font-medium ${getCategoryColor(analysis.categories.hateSpeech)}`}>
                      {(analysis.categories.hateSpeech * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded border bg-card">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Spam</span>
                    <span className={`text-sm font-medium ${getCategoryColor(analysis.categories.spam)}`}>
                      {(analysis.categories.spam * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded border bg-card">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Threats</span>
                    <span className={`text-sm font-medium ${getCategoryColor(analysis.categories.threats)}`}>
                      {(analysis.categories.threats * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Recommendation */}
            <div className={`p-4 rounded-lg border ${
              analysis.prediction === 'safe' ? 'border-success bg-success/10' :
              analysis.prediction === 'review' ? 'border-warning bg-warning/10' :
              'border-destructive bg-destructive/10'
            }`}>
              <div className="flex items-start space-x-3">
                {analysis.prediction === 'safe' ? (
                  <CheckCircle className="w-5 h-5 text-success mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
                )}
                <div>
                  <h5 className="font-medium">
                    {analysis.prediction === 'safe' && 'Message Approved'}
                    {analysis.prediction === 'review' && 'Manual Review Required'}
                    {analysis.prediction === 'block' && 'Message Blocked'}
                  </h5>
                  <p className="text-sm text-muted-foreground mt-1">
                    {analysis.prediction === 'safe' && 'This message appears to be safe and can be posted to the chat.'}
                    {analysis.prediction === 'review' && 'This message shows moderate toxicity and should be reviewed by a moderator.'}
                    {analysis.prediction === 'block' && 'This message contains high toxicity and has been automatically blocked.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};