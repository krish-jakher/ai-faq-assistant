import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Volume2, ThumbsUp, ThumbsDown, Loader2, MessageSquare, Bookmark as BookmarkIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage, FAQ } from '../../types';
import { chatService, faqService } from '../../services/api';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  sessionId: string;
  selectedQuestion: string | null;
  clearSelectedQuestion: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  setMessages, 
  sessionId, 
  selectedQuestion, 
  clearSelectedQuestion 
}) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [allFaqs, setAllFaqs] = useState<FAQ[]>([]);
  const [suggestions, setSuggestions] = useState<FAQ[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Fetch FAQs for live suggestions
    faqService.getFaqs().then(setAllFaqs).catch(console.error);

    // Setup speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (selectedQuestion) {
      handleSend(selectedQuestion);
      clearSelectedQuestion();
    }
  }, [selectedQuestion]);

  useEffect(() => {
    if (input.trim().length > 2) {
      const query = input.toLowerCase();
      const filtered = allFaqs.filter(f => f.question.toLowerCase().includes(query)).slice(0, 3);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [input, allFaqs]);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSuggestions([]);
    setIsTyping(true);

    try {
      const response = await chatService.sendMessage(text, sessionId);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: response.answer,
        timestamp: new Date(),
        faqId: response.faq_id,
        confidenceScore: response.confidence_score,
        matchingMethod: response.matching_method,
        similarQuestions: response.similar_questions
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: "I'm sorry, I'm having trouble connecting to the server.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleBookmark = async (faqId: number) => {
    try {
      await faqService.addBookmark(faqId);
    } catch (err) {
      console.error("Error bookmarking FAQ:", err);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full relative">
      
      {/* Header */}
      <header className="px-6 py-4 border-b border-glass-borderLight dark:border-glass-borderDark flex items-center justify-between glass-panel rounded-none border-t-0 border-x-0 z-10">
        <div>
          <h1 className="text-xl font-bold">FAQ Assistant</h1>
          <p className="text-xs text-slate-500">Semantic Search Engine Active</p>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-50">
            <MessageSquare size={48} className="mb-4" />
            <h2 className="text-2xl font-semibold mb-2">How can I help you today?</h2>
            <p>Try asking a question about your account, orders, or delivery.</p>
          </div>
        ) : (
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] ${msg.sender === 'user' ? 'order-1' : 'order-2'}`}>
                  <div className={`p-4 rounded-2xl ${
                    msg.sender === 'user' 
                      ? 'bg-primary-500 text-white rounded-tr-sm shadow-md' 
                      : 'bg-white dark:bg-[#1a1b26] border border-slate-100 dark:border-slate-800 rounded-tl-sm shadow-sm'
                  }`}>
                    <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{msg.text}</p>
                    
                    {/* Bot Actions */}
                    {msg.sender === 'bot' && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <div className="flex gap-1">
                          <button onClick={() => speak(msg.text)} className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-slate-400 hover:text-primary-500 transition-colors" title="Read Aloud">
                            <Volume2 size={16} />
                          </button>
                          {msg.faqId && (
                            <button 
                              onClick={() => handleBookmark(msg.faqId!)} 
                              className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-slate-400 hover:text-primary-500 transition-colors" 
                              title="Bookmark FAQ"
                            >
                              <BookmarkIcon size={16} />
                            </button>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button className="p-1.5 hover:bg-emerald-500/10 rounded-lg text-slate-400 hover:text-emerald-500 transition-colors">
                            <ThumbsUp size={16} />
                          </button>
                          <button className="p-1.5 hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-500 transition-colors">
                            <ThumbsDown size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-white dark:bg-[#1a1b26] border border-slate-100 dark:border-slate-800 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
              <span className="flex gap-1">
                <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0 }} className="w-2 h-2 bg-primary-400 rounded-full"/>
                <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-primary-400 rounded-full"/>
                <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-primary-400 rounded-full"/>
              </span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-transparent z-10 relative">
        <AnimatePresence>
          {suggestions.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-full left-4 right-4 mb-2 glass-panel p-2 flex flex-col gap-1 overflow-hidden"
            >
              <div className="px-3 py-1 text-xs font-semibold text-slate-400 uppercase">Live Suggestions</div>
              {suggestions.map((s, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSend(s.question)}
                  className="text-left px-4 py-2 hover:bg-primary-500/10 rounded-xl transition-colors truncate text-sm"
                >
                  {s.question}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-4xl mx-auto relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything..."
            className="w-full glass-input py-4 pl-6 pr-24 shadow-lg focus:shadow-primary-500/20"
          />
          <div className="absolute right-2 flex items-center gap-1">
            <button 
              onClick={toggleListen}
              className={`p-2.5 rounded-xl transition-colors ${isListening ? 'bg-red-500/20 text-red-500 animate-pulse' : 'hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
            >
              <Mic size={20} />
            </button>
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim()}
              className="p-2.5 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50 disabled:hover:bg-primary-500 transition-colors shadow-md shadow-primary-500/30"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
