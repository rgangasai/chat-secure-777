// Local storage service for analyzed messages
export interface AnalyzedMessage {
  id: string;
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
  room: string;
  timestamp: string;
}

const STORAGE_KEY = 'chatsecure_analyzed_messages';
const MAX_STORED_MESSAGES = 100;

export const storageService = {
  // Save analyzed message
  saveMessage: (message: Omit<AnalyzedMessage, 'id' | 'timestamp'>): AnalyzedMessage => {
    const messages = storageService.getMessages();
    const newMessage: AnalyzedMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };
    
    const updatedMessages = [newMessage, ...messages].slice(0, MAX_STORED_MESSAGES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMessages));
    
    return newMessage;
  },

  // Get all messages
  getMessages: (): AnalyzedMessage[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return [];
    }
  },

  // Get messages by filter
  getFilteredMessages: (filter: {
    prediction?: 'safe' | 'review' | 'block';
    room?: string;
    minToxicity?: number;
    maxToxicity?: number;
  }): AnalyzedMessage[] => {
    const messages = storageService.getMessages();
    return messages.filter(msg => {
      if (filter.prediction && msg.prediction !== filter.prediction) return false;
      if (filter.room && msg.room !== filter.room) return false;
      if (filter.minToxicity !== undefined && msg.toxicityScore < filter.minToxicity) return false;
      if (filter.maxToxicity !== undefined && msg.toxicityScore > filter.maxToxicity) return false;
      return true;
    });
  },

  // Get statistics
  getStats: () => {
    const messages = storageService.getMessages();
    const total = messages.length;
    const flagged = messages.filter(m => m.prediction === 'review' || m.prediction === 'block').length;
    const blocked = messages.filter(m => m.prediction === 'block').length;
    const avgToxicity = total > 0 
      ? messages.reduce((sum, m) => sum + m.toxicityScore, 0) / total 
      : 0;

    return {
      total,
      flagged,
      blocked,
      safe: total - flagged,
      avgToxicity,
      toxicityRate: total > 0 ? (flagged / total) * 100 : 0,
    };
  },

  // Clear all messages
  clearMessages: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  // Delete specific message
  deleteMessage: (id: string) => {
    const messages = storageService.getMessages();
    const updated = messages.filter(m => m.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },
};
