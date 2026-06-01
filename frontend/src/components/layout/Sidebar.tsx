import React from 'react';
import { NavLink } from 'react-router-dom';
import { MessageSquare, Settings, Sun, Moon, Database, Bookmark, History, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onOpenModal: (type: 'history' | 'bookmarks') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, theme, toggleTheme, onOpenModal }) => {
  return (
    <motion.div 
      animate={{ width: isOpen ? 260 : 80 }}
      className="h-screen glass-panel rounded-none border-y-0 border-l-0 flex flex-col z-20 flex-shrink-0 transition-all duration-300"
    >
      <div className="p-4 flex items-center justify-between">
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-indigo-500"
            >
              SupportAI
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={toggleSidebar} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors">
          <Menu size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        
        <div>
          {isOpen && <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-3">Menu</h3>}
          <nav className="space-y-1">
            <NavItem to="/" icon={<MessageSquare size={20} />} label="Chat" isOpen={isOpen} />
            <NavItem to="/admin" icon={<Database size={20} />} label="Dashboard" isOpen={isOpen} />
          </nav>
        </div>

        <div>
          {isOpen && <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-3">Saved</h3>}
          <nav className="space-y-1 flex flex-col">
            <button 
              onClick={() => onOpenModal('history')} 
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 text-left"
            >
              <History size={20} className="flex-shrink-0" />
              <AnimatePresence>
                {isOpen && (
                  <motion.span 
                    initial={{ opacity: 0, width: 0 }} 
                    animate={{ opacity: 1, width: 'auto' }} 
                    exit={{ opacity: 0, width: 0 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    History
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button 
              onClick={() => onOpenModal('bookmarks')} 
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 text-left"
            >
              <Bookmark size={20} className="flex-shrink-0" />
              <AnimatePresence>
                {isOpen && (
                  <motion.span 
                    initial={{ opacity: 0, width: 0 }} 
                    animate={{ opacity: 1, width: 'auto' }} 
                    exit={{ opacity: 0, width: 0 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    Bookmarks
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </nav>
        </div>

      </div>

      <div className="p-4 border-t border-glass-borderLight dark:border-glass-borderDark flex items-center justify-between">
        <button 
          onClick={toggleTheme} 
          className="flex items-center gap-3 w-full p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          {isOpen && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
        </button>
      </div>
    </motion.div>
  );
};

const NavItem = ({ to, icon, label, isOpen }: { to: string, icon: React.ReactNode, label: string, isOpen: boolean }) => (
  <NavLink 
    to={to} 
    className={({ isActive }) => `
      flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
      ${isActive ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400' : 'hover:bg-black/5 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300'}
    `}
  >
    {icon}
    <AnimatePresence>
      {isOpen && (
        <motion.span 
          initial={{ opacity: 0, width: 0 }} 
          animate={{ opacity: 1, width: 'auto' }} 
          exit={{ opacity: 0, width: 0 }}
          className="whitespace-nowrap"
        >
          {label}
        </motion.span>
      )}
    </AnimatePresence>
  </NavLink>
);

export default Sidebar;
