import React from 'react';
import { ChatMessage } from '../../types';
import { HelpCircle, BarChart3, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface RightPanelProps {
  messages: ChatMessage[];
  onSelectQuestion?: (question: string) => void;
}

const RightPanel: React.FC<RightPanelProps> = ({ messages, onSelectQuestion }) => {
  const lastBotMessage = [...messages].reverse().find(m => m.sender === 'bot');

  return (
    <div className="h-full flex flex-col space-y-6 overflow-y-auto pb-6 scrollbar-hide">
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 size={20} className="text-primary-500" />
          Search Insights
        </h2>
        
        <AnimatePresence mode="popLayout">
          {lastBotMessage ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={lastBotMessage.id}
              className="space-y-4"
            >
              <div className="glass-panel p-4 bg-white/40 dark:bg-black/20 border-none shadow-sm">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Confidence Score</div>
                <div className="text-2xl font-bold flex items-end gap-2">
                  {((lastBotMessage.confidenceScore || 0) * 100).toFixed(1)}%
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-3 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(lastBotMessage.confidenceScore || 0) * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-1.5 rounded-full ${
                      (lastBotMessage.confidenceScore || 0) > 0.7 ? 'bg-emerald-500' : 
                      (lastBotMessage.confidenceScore || 0) > 0.4 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                  />
                </div>
              </div>

              <div className="glass-panel p-4 bg-white/40 dark:bg-black/20 border-none shadow-sm">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Matching Algorithm</div>
                <div className="font-medium capitalize text-slate-800 dark:text-slate-200">
                  {lastBotMessage.matchingMethod?.replace('_', ' ') || 'None'}
                </div>
              </div>
              
              {lastBotMessage.similarQuestions && lastBotMessage.similarQuestions.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <HelpCircle size={16} /> Similar Questions
                  </h3>
                  <div className="space-y-2">
                    {lastBotMessage.similarQuestions.map((sq, i) => (
                      <div 
                        key={i} 
                        onClick={() => onSelectQuestion?.(sq)}
                        className="text-sm p-3 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-primary-500/10 hover:text-primary-600 dark:hover:text-primary-400 transition-colors cursor-pointer text-slate-700 dark:text-slate-300 font-medium"
                      >
                        {sq}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-48 text-slate-400 text-center px-4"
            >
              <AlertCircle size={32} className="mb-3 opacity-50" />
              <p className="text-sm">Ask a question to see semantic matching insights.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default RightPanel;
