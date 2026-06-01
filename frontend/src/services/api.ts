import axios from 'axios';
import { FAQ, AnalyticsData } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const chatService = {
  sendMessage: async (message: string, sessionId: string) => {
    const response = await api.post('/chat', { message, session_id: sessionId });
    return response.data;
  },
  submitFeedback: async (chatId: number, isHelpful: boolean) => {
    const response = await api.post('/feedback', { chat_id: chatId, is_helpful: isHelpful });
    return response.data;
  },
  getHistory: async () => {
    const response = await api.get('/history');
    return response.data;
  },
  clearHistory: async () => {
    const response = await api.delete('/history');
    return response.data;
  }
};

export const faqService = {
  getFaqs: async (): Promise<FAQ[]> => {
    const response = await api.get('/faqs');
    return response.data;
  },
  addBookmark: async (faqId: number) => {
    const response = await api.post('/bookmark', { faq_id: faqId });
    return response.data;
  },
  getBookmarks: async (): Promise<FAQ[]> => {
    const response = await api.get('/bookmarks');
    return response.data;
  },
  removeBookmark: async (faqId: number) => {
    const response = await api.delete(`/bookmark/${faqId}`);
    return response.data;
  }
};

export const analyticsService = {
  getAnalytics: async (): Promise<AnalyticsData> => {
    const response = await api.get('/analytics');
    return response.data;
  }
};
