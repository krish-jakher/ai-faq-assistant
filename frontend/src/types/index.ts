export interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
  faqId?: number;
  confidenceScore?: number;
  matchingMethod?: string;
  similarQuestions?: string[];
}

export interface AnalyticsData {
  total_questions: number;
  search_success_rate: number;
  average_confidence: number;
  most_asked_questions: {question: string, count: number}[];
  faq_popularity: {question: string, count: number}[];
}
