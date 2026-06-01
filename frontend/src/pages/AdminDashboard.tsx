import React, { useState, useEffect } from 'react';
import { analyticsService, faqService } from '../services/api';
import { AnalyticsData, FAQ } from '../types';
import { BarChart, Users, Zap, CheckCircle2, Plus, Edit2, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);

  useEffect(() => {
    analyticsService.getAnalytics().then(setAnalytics).catch(console.error);
    faqService.getFaqs().then(setFaqs).catch(console.error);
  }, []);

  if (!analytics) return <div className="p-8">Loading analytics...</div>;

  return (
    <div className="h-full overflow-y-auto p-8 max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
          <p className="text-slate-500">System performance and knowledge base metrics</p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <MetricCard icon={<Users />} title="Total Questions" value={analytics.total_questions.toString()} />
        <MetricCard 
          icon={<CheckCircle2 />} 
          title="Success Rate" 
          value={`${analytics.search_success_rate.toFixed(1)}%`} 
          trend="+2.4%"
        />
        <MetricCard 
          icon={<Zap />} 
          title="Avg Confidence" 
          value={`${(analytics.average_confidence * 100).toFixed(1)}%`} 
        />
        <MetricCard 
          icon={<BarChart />} 
          title="KB Size" 
          value={faqs.length.toString()} 
          subtitle="Total FAQs"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Most Asked */}
        <div className="lg:col-span-1 glass-panel p-6">
          <h3 className="text-lg font-semibold mb-6">Most Asked Questions</h3>
          <div className="space-y-4">
            {analytics.most_asked_questions.map((q, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="truncate pr-4 text-sm font-medium">{q.question}</div>
                <div className="bg-primary-500/10 text-primary-600 px-3 py-1 rounded-full text-xs font-bold">
                  {q.count}
                </div>
              </div>
            ))}
            {analytics.most_asked_questions.length === 0 && (
              <div className="text-sm text-slate-500">No data available yet.</div>
            )}
          </div>
        </div>

        {/* FAQ Management */}
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col h-[500px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Knowledge Base</h3>
            <button className="bg-primary-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-primary-600 transition-colors text-sm font-medium shadow-lg shadow-primary-500/20">
              <Plus size={16} /> Add FAQ
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto -mx-6 px-6">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-glass-light dark:bg-glass-dark backdrop-blur-xl">
                <tr className="text-slate-500 border-b border-glass-borderLight dark:border-glass-borderDark">
                  <th className="pb-3 font-semibold w-1/2">Question</th>
                  <th className="pb-3 font-semibold w-1/4">Category</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass-borderLight dark:divide-glass-borderDark">
                {faqs.slice(0, 50).map(faq => (
                  <tr key={faq.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-4 pr-4 font-medium truncate max-w-[200px]">{faq.question}</td>
                    <td className="py-4">
                      <span className="px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-xs font-medium">
                        {faq.category}
                      </span>
                    </td>
                    <td className="py-4 text-right flex justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-primary-500 transition-colors"><Edit2 size={16} /></button>
                      <button className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, title, value, subtitle, trend }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass-panel p-6 relative overflow-hidden group"
  >
    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity text-primary-500 transform scale-150 -translate-y-4 translate-x-4">
      {icon}
    </div>
    <div className="text-primary-500 mb-4">{icon}</div>
    <div className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">{title}</div>
    <div className="text-3xl font-bold">{value}</div>
    {subtitle && <div className="text-xs text-slate-400 mt-2">{subtitle}</div>}
    {trend && <div className="text-xs text-emerald-500 mt-2 font-medium">{trend} this week</div>}
  </motion.div>
);

export default AdminDashboard;
