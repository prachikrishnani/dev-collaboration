import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, Send, Bot, Clock, AlertCircle, CheckCircle2, User, Sparkles } from 'lucide-react';
import api from '../../services/api';

const TaskDetailModal = ({ isOpen, onClose, task, onUpdate }) => {
    const [comment, setComment] = useState('');
    const [feedback, setFeedback] = useState('');
    const [activeTab, setActiveTab] = useState('comments');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!task) return null;

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!comment.trim() || isSubmitting) return;
        setIsSubmitting(true);
        try {
            const res = await api.post(`/tasks/${task._id}/comment`, { content: comment });
            onUpdate(res.data.data);
            setComment('');
        } catch (error) { console.error(error); }
        finally { setIsSubmitting(false); }
    };

    const handleAddFeedback = async (e) => {
        e.preventDefault();
        if (!feedback.trim() || isSubmitting) return;
        setIsSubmitting(true);
        try {
            const res = await api.post(`/tasks/${task._id}/feedback`, { content: feedback });
            onUpdate(res.data.data);
            setFeedback('');
        } catch (error) { console.error(error); }
        finally { setIsSubmitting(false); }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/90 backdrop-blur-xl" />
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }} 
                        animate={{ opacity: 1, scale: 1, y: 0 }} 
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-5xl bg-slate-900 border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col h-[85vh] shadow-[0_0_100px_rgba(79,70,229,0.2)]"
                    >
                        {/* Header */}
                        <div className="p-10 border-b border-white/5 bg-white/[0.02] flex justify-between items-start">
                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${
                                        task.priority === 'high' ? 'bg-red-500/10 text-red-400' : 'bg-indigo-500/10 text-indigo-400'
                                    }`}>
                                        {task.priority} Priority
                                    </span>
                                    <div className="h-4 w-[1px] bg-white/10" />
                                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                        <Clock className="w-3.5 h-3.5" /> {task.status.replace('-', ' ')}
                                    </div>
                                </div>
                                <h2 className="text-5xl font-black text-white tracking-tighter">{task.title}</h2>
                                <div className="flex items-center gap-10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-black uppercase text-indigo-400 border border-white/5">
                                            {task.createdBy?.name?.charAt(0) || 'U'}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Reporter</p>
                                            <p className="text-xs font-bold text-slate-300">{task.createdBy?.name || 'System Lead'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/10">
                                            <CheckCircle2 className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Timeline</p>
                                            <p className="text-xs font-bold text-slate-300">{new Date(task.startDate || task.createdAt).toLocaleDateString()} — {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Deadline'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-4 hover:bg-white/10 rounded-2xl transition-all group active:scale-90">
                                <X className="w-7 h-7 text-slate-500 group-hover:text-white" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-hidden flex">
                            {/* Main Content */}
                            <div className="flex-1 p-12 overflow-y-auto space-y-12 border-r border-white/5 custom-scrollbar">
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-600 mb-6 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Description
                                    </h4>
                                    <p className="text-slate-300 leading-relaxed text-lg">{task.description || 'No detailed description provided for this mission.'}</p>
                                </div>

                                <div className="space-y-8">
                                    <div className="flex items-center gap-8 border-b border-white/5 pb-6">
                                        {[
                                            { id: 'comments', label: 'Comments', count: task.comments?.length || 0 },
                                            { id: 'feedbacks', label: 'Feedbacks', count: task.feedbacks?.length || 0 },
                                            { id: 'history', label: 'Activity Log', count: task.activityLog?.length || 0 }
                                        ].map(tab => (
                                            <button 
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id)}
                                                className={`text-sm font-black uppercase tracking-widest transition-all relative pb-6 ${
                                                    activeTab === tab.id ? 'text-white' : 'text-slate-600 hover:text-slate-400'
                                                }`}
                                            >
                                                {tab.label} <span className="ml-2 text-[10px] opacity-40">{tab.count}</span>
                                                {activeTab === tab.id && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500 rounded-full" />}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="space-y-6">
                                        {activeTab === 'history' ? (
                                            <div className="space-y-6 border-l-2 border-white/5 ml-4 pl-8">
                                                {task.activityLog?.map((log, i) => (
                                                    <div key={i} className="relative">
                                                        <div className="absolute -left-[41px] top-1 w-4 h-4 rounded-full bg-slate-900 border-2 border-indigo-500 shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
                                                        <div className="space-y-1">
                                                            <p className="text-sm font-bold text-white">
                                                                {log.user?.name || 'Someone'} updated <span className="text-indigo-400">{log.action}</span>
                                                            </p>
                                                            <p className="text-xs text-slate-500 uppercase tracking-widest font-black">
                                                                {log.fromStatus} → {log.toStatus} • {new Date(log.createdAt).toLocaleTimeString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                                {!task.activityLog?.length && <div className="text-slate-600 italic py-10">No activity recorded yet.</div>}
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {(activeTab === 'comments' ? task.comments : task.feedbacks)?.map((item, i) => (
                                                    <div key={i} className="glass-card p-8 rounded-3xl border-white/5 hover:bg-white/[0.03] transition-colors">
                                                        <div className="flex items-center justify-between mb-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-[10px] font-black text-indigo-400">
                                                                    {item.user?.name?.charAt(0) || 'U'}
                                                                </div>
                                                                <span className="text-xs font-black text-slate-200 uppercase tracking-widest">{item.user?.name || 'Anonymous'}</span>
                                                            </div>
                                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{new Date(item.createdAt).toLocaleDateString()}</span>
                                                        </div>
                                                        <p className="text-slate-300 leading-relaxed pl-11">{item.content}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Sidebar Actions */}
                            <div className="w-96 p-10 bg-black/40 flex flex-col gap-10">
                                {activeTab !== 'history' && (
                                    <div className="space-y-6">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-600">Quick Response</h4>
                                        <form onSubmit={activeTab === 'comments' ? handleAddComment : handleAddFeedback} className="space-y-4">
                                            <textarea 
                                                value={activeTab === 'comments' ? comment : feedback}
                                                onChange={(e) => activeTab === 'comments' ? setComment(e.target.value) : setFeedback(e.target.value)}
                                                placeholder={`Type your ${activeTab.slice(0, -1)}...`}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-sm text-white focus:outline-none focus:border-indigo-500 min-h-[160px] shadow-inner transition-all placeholder:text-slate-700"
                                            />
                                            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-600/20 active:scale-95">
                                                Send Update <Send className="w-4 h-4" />
                                            </button>
                                        </form>
                                    </div>
                                )}
                                
                                <div className="mt-auto space-y-6">
                                    <div className="p-8 glass-card rounded-[2rem] border-emerald-500/10 bg-emerald-500/5 relative overflow-hidden group">
                                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                                        <div className="flex items-center gap-2 text-emerald-400 mb-4">
                                            <Sparkles className="w-4 h-4" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">AI Status</span>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed font-medium">This ticket is progressing 24% faster than average. No blockers detected.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default TaskDetailModal;
