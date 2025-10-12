import { useState, useCallback } from 'react';
import { pipeline } from '@huggingface/transformers';

export interface MessageAnalysis {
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
  highlightedWords: Array<{word: string, type: string, severity: number}>;
}

// Enhanced keyword detection with severity levels
const toxicityKeywords = {
  harassment: {
    mild: ['annoying', 'dumb', 'stupid', 'lame', 'idiot', 'moron'],
    moderate: ['loser', 'pathetic', 'worthless', 'failure', 'trash'],
    severe: ['disgusting', 'piece of trash', 'scum', 'vermin', 'die', 'kill yourself']
  },
  hateSpeech: {
    mild: ['weird', 'different', 'strange'],
    moderate: ['racist', 'sexist', 'bigot', 'hate'],
    severe: ['nazi', 'supremacist', 'terrorist', 'subhuman']
  },
  spam: {
    mild: ['offer', 'deal', 'discount', 'sale'],
    moderate: ['buy now', 'click here', 'limited time', 'act now'],
    severe: ['free money', 'get rich quick', 'miracle cure', 'win now']
  },
  threats: {
    mild: ['hurt', 'harm', 'pain', 'suffer'],
    moderate: ['violence', 'attack', 'destroy', 'beat'],
    severe: ['kill', 'murder', 'bomb', 'shoot', 'die', 'death threat']
  }
};

export const useToxicityAnalysis = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeMessage = useCallback(async (text: string): Promise<MessageAnalysis> => {
    setIsAnalyzing(true);
    
    try {
      // Word highlighting analysis
      const highlightedWords: Array<{word: string, type: string, severity: number}> = [];
      const lowerText = text.toLowerCase();
      
      // Scan for keywords
      Object.entries(toxicityKeywords).forEach(([category, severityLevels]) => {
        Object.entries(severityLevels).forEach(([severity, keywords]) => {
          const severityScore = severity === 'mild' ? 0.3 : severity === 'moderate' ? 0.6 : 0.9;
          keywords.forEach(keyword => {
            if (lowerText.includes(keyword)) {
              highlightedWords.push({
                word: keyword,
                type: category,
                severity: severityScore
              });
            }
          });
        });
      });

      let toxicityScore = 0;
      let useMLResult = false;

      // Try to use ML model
      try {
        const classifier = await pipeline('text-classification', 'Xenova/toxic-bert');
        const results = await classifier(text) as Array<{label: string, score: number}>;
        
        const toxicResult = results.find((r) => r.label === 'TOXIC') || results[0];
        toxicityScore = toxicResult.label === 'TOXIC' ? toxicResult.score : (1 - toxicResult.score);
        useMLResult = true;
      } catch (error) {
        console.log('ML model unavailable, using enhanced keyword detection');
        // Fallback to keyword-based scoring
        let keywordScore = 0;
        highlightedWords.forEach(hw => {
          keywordScore += hw.severity;
        });
        toxicityScore = Math.min(keywordScore / 2, 1); // Normalize
      }
      
      // Enhanced category analysis
      const categories = {
        harassment: Math.min(1, 
          Object.values(toxicityKeywords.harassment).flat().reduce((score, word) => 
            lowerText.includes(word) ? score + 0.25 : score, 0
          ) + (useMLResult ? toxicityScore * 0.3 : 0)
        ),
        hateSpeech: Math.min(1,
          Object.values(toxicityKeywords.hateSpeech).flat().reduce((score, word) => 
            lowerText.includes(word) ? score + 0.3 : score, 0
          ) + (useMLResult ? toxicityScore * 0.25 : 0)
        ),
        spam: Math.min(1,
          Object.values(toxicityKeywords.spam).flat().reduce((score, word) => 
            lowerText.includes(word) ? score + 0.2 : score, 0
          )
        ),
        threats: Math.min(1,
          Object.values(toxicityKeywords.threats).flat().reduce((score, word) => 
            lowerText.includes(word) ? score + 0.35 : score, 0
          ) + (useMLResult ? toxicityScore * 0.3 : 0)
        )
      };
      
      // Boost toxicity score based on category scores
      const maxCategory = Math.max(...Object.values(categories));
      toxicityScore = Math.max(toxicityScore, maxCategory * 0.8);
      
      // Determine prediction with clearer thresholds
      let prediction: 'safe' | 'review' | 'block' = 'safe';
      
      if (toxicityScore >= 0.75 || maxCategory >= 0.7) {
        prediction = 'block';
      } else if (toxicityScore >= 0.45 || maxCategory >= 0.4) {
        prediction = 'review';
      }
      
      const confidence = useMLResult 
        ? Math.min(0.95, 0.75 + (toxicityScore * 0.2))
        : Math.min(0.85, 0.65 + (toxicityScore * 0.15));

      return {
        message: text,
        toxicityScore,
        categories,
        prediction,
        confidence,
        highlightedWords
      };
      
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  return { analyzeMessage, isAnalyzing };
};
