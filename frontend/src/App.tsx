import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import RightPanel from './components/layout/RightPanel';
import ChatInterface from './components/chat/ChatInterface';
import AdminDashboard from './pages/AdminDashboard';
import { ChatMessage, FAQ } from './types';
import { faqService, chatService } from './services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Bookmark as BookmarkIcon, History as HistoryIcon } from 'lucide-react';

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeChat] = useState<string>(() => 'session-' + Math.random().toString(36).substring(7));
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  
  const [activeModal, setActiveModal] = useState<'history' | 'bookmarks' | null>(null);
  const [bookmarks, setBookmarks] = useState<FAQ[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  // Load data for modals when active
  useEffect(() => {
    if (activeModal === 'bookmarks') {
      faqService.getBookmarks().then(setBookmarks).catch(console.error);
    } else if (activeModal === 'history') {
      chatService.getHistory().then(setHistory).catch(console.error);
    }
  }, [activeModal]);

  const handleRemoveBookmark = async (faqId: number) => {
    try {
      await faqService.removeBookmark(faqId);
      setBookmarks(prev => prev.filter(b => b.id !== faqId));
    } catch (err) {
      console.error("Error removing bookmark:", err);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm("Are you sure you want to clear all chat history?")) {
      try {
        await chatService.clearHistory();
        setHistory([]);
      } catch (err) {
        console.error("Error clearing history:", err);
      }
    }
  };

  const handleAskFromModal = (question: string) => {
    setSelectedQuestion(question);
    setActiveModal(null);
  };

  // System theme detection
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <Router>
      <div className={`min-h-screen flex w-full transition-colors duration-500 ${theme === 'dark' ? 'bg-mesh-dark text-white' : 'bg-mesh-light text-slate-900'}`}>
        
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen} 
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
          theme={theme} 
          toggleTheme={toggleTheme} 
          onOpenModal={setActiveModal}
        />
        
        {/* Main Content Area */}
        <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
          <Routes>
            <Route 
              path="/" 
              element={
                <ChatInterface 
                  messages={messages} 
                  setMessages={setMessages} 
                  sessionId={activeChat} 
                  selectedQuestion={selectedQuestion}
                  clearSelectedQuestion={() => setSelectedQuestion(null)}
                />
              } 
            />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
        
        {/* Right Panel for insights */}
        <div className="hidden lg:block w-80 h-screen p-4 border-l border-glass-borderLight dark:border-glass-borderDark">
          <Routes>
            <Route path="/" element={<RightPanel messages={messages} onSelectQuestion={setSelectedQuestion} />} />
            <Route path="/admin" element={<div className="p-4 text-sm text-slate-500">Admin Context</div>} />
          </Routes>
        </div>

      </div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {activeModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-50 p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-2xl glass-panel max-h-[80vh] flex flex-col p-6 overflow-hidden bg-white/90 dark:bg-[#0d0e15]/95 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-glass-borderLight dark:border-glass-borderDark pb-4 mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  {activeModal === 'bookmarks' ? <BookmarkIcon size={20} className="text-primary-500" /> : <HistoryIcon size={20} className="text-primary-500" />}
                  {activeModal === 'bookmarks' ? 'Bookmarked FAQs' : 'Search History'}
                </h2>
                <div className="flex items-center gap-2">
                  {activeModal === 'history' && (
                    <button 
                      onClick={handleClearHistory}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 dark:hover:text-red-400 px-3 py-1.5 rounded-xl hover:bg-red-500/10 transition-colors font-medium animate-none"
                    >
                      <Trash2 size={14} /> Clear History
                    </button>
                  )}
                  <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                {activeModal === 'bookmarks' ? (
                  bookmarks.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <BookmarkIcon size={40} className="mx-auto mb-3 opacity-30 text-primary-500 animate-pulse" />
                      <p className="font-semibold text-slate-700 dark:text-slate-300">No bookmarked FAQs yet</p>
                      <p className="text-xs mt-1 text-slate-400">Click the bookmark icon in chat responses to save them here!</p>
                    </div>
                  ) : (
                    bookmarks.map((faq) => (
                      <div key={faq.id} className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-primary-500/5 transition-colors border border-glass-borderLight dark:border-glass-borderDark group relative">
                        <div className="flex justify-between items-start gap-4">
                          <div className="cursor-pointer flex-1 text-left" onClick={() => handleAskFromModal(faq.question)}>
                            <span className="text-xs font-semibold text-primary-500 uppercase">{faq.category}</span>
                            <h4 className="font-semibold text-[15px] mt-0.5 text-slate-800 dark:text-slate-200 group-hover:text-primary-500 transition-colors">{faq.question}</h4>
                            <p className="text-sm mt-2 text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">{faq.answer}</p>
                          </div>
                          <button 
                            onClick={() => handleRemoveBookmark(faq.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                            title="Remove Bookmark"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )
                ) : (
                  history.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <HistoryIcon size={40} className="mx-auto mb-3 opacity-30 text-primary-500 animate-pulse" />
                      <p className="font-semibold text-slate-700 dark:text-slate-300">No search history yet</p>
                      <p className="text-xs mt-1 text-slate-400">Ask questions in the chat to build search history!</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <div key={item.id} className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-glass-borderLight dark:border-glass-borderDark flex flex-col gap-2">
                        <div className="flex justify-between items-center text-xs text-slate-400">
                          <span>Session ID: {item.session_id.substring(8, 14)}</span>
                          <span>{new Date(item.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="cursor-pointer text-left" onClick={() => handleAskFromModal(item.user_message)}>
                          <div className="font-semibold text-slate-700 dark:text-slate-300 text-sm">Q: {item.user_message}</div>
                          <div className="text-slate-500 dark:text-slate-400 text-sm mt-1">A: {item.bot_response}</div>
                        </div>
                        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/50 text-[11px] text-slate-400">
                          <span className="bg-primary-500/10 text-primary-500 px-2 py-0.5 rounded-full font-semibold">
                            {(item.confidence_score * 100).toFixed(1)}% Conf
                          </span>
                          <span className="capitalize">Method: {item.matching_method}</span>
                        </div>
                      </div>
                    ))
                  )
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Router>
  );
}

export default App;
