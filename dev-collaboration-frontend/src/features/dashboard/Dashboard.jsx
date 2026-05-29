import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Folder, Users, ArrowUpRight, Layout, Search, Loader2, LogOut, Bell, Settings, Zap, Grid, List as ListIcon, ChevronLeft, ChevronRight, Palette, Calendar, Ticket, BrainCircuit, BarChart3, PieChart, Activity, Clock, Filter, Briefcase } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getProjects, createProject } from '../projects/projectSlice';
import { logout } from '../auth/authSlice';
import { setTheme, resetTheme } from '../theme/themeSlice';
import AIAssistant from './AIAssistant';

const Dashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { projects, isLoading } = useSelector((state) => state.projects);
    const { user } = useSelector((state) => state.auth);
    const { primaryColor, primaryContrast, secondaryColor, secondaryContrast, bgColor, bgContrast } = useSelector((state) => state.theme);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isAiOpen, setIsAiOpen] = useState(false);
    const [detailView, setDetailView] = useState(null);
    const [projectFilter, setProjectFilter] = useState('All');
    const [newProject, setNewProject] = useState({ name: '', description: '' });

    const TABS = [
        { icon: <Grid className="w-5 h-5" />, label: 'Dashboard' },
        { icon: <Folder className="w-5 h-5" />, label: 'Projects' },
        { icon: <Bell className="w-5 h-5" />, label: 'Notifications' },
        { icon: <Settings className="w-5 h-5" />, label: 'Settings' },
    ];

    // Force sync theme with DOM
    useEffect(() => {
        const root = document.documentElement;
        root.style.setProperty('--primary-color', primaryColor);
        root.style.setProperty('--secondary-color', secondaryColor);
        root.style.setProperty('--bg-color', bgColor);
        root.style.setProperty('--bg-contrast', bgContrast);
        root.style.setProperty('--primary-shadow', `${primaryColor}33`);
    }, [primaryColor, secondaryColor, bgColor, bgContrast]);

    useEffect(() => {
        dispatch(getProjects());
    }, [dispatch]);

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            await dispatch(createProject(newProject)).unwrap();
            setIsModalOpen(false);
            setNewProject({ name: '', description: '' });
        } catch (error) { console.error(error); }
    };

    const handleThemeChange = (type, value) => {
        const themeUpdate = {
            primary: type === 'primary' ? value : primaryColor,
            secondary: type === 'secondary' ? value : secondaryColor,
            bg: type === 'bg' ? value : bgColor
        };
        dispatch(setTheme(themeUpdate));
    };

    const renderChart = (data, type = 'bar') => {
        if (type === 'bar') {
            return (
                <div className="flex items-end gap-3 h-32 mt-4">
                    {data.map((val, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                            <motion.div 
                                initial={{ height: 0 }}
                                animate={{ height: `${val}%` }}
                                className="w-full bg-indigo-500/20 group-hover:bg-indigo-500/40 rounded-t-lg relative transition-colors"
                            >
                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold">{val}</div>
                            </motion.div>
                            <span className="text-[10px] text-slate-500 font-bold">W{i+1}</span>
                        </div>
                    ))}
                </div>
            );
        }
        return null;
    };

    const renderDashboardOverview = () => (
        <div className="max-w-7xl mx-auto space-y-12">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div>
                    <h1 className="text-6xl font-black tracking-tighter mb-4" style={{ color: bgContrast }}>Analytics <span className="text-indigo-500">Nexus</span></h1>
                    <p className="text-slate-500 text-xl max-w-2xl leading-relaxed">Real-time intelligence and resource allocation for your projects.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div 
                        onClick={() => setDetailView('System Health')}
                        className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-3 cursor-pointer hover:bg-emerald-500/10 transition-all border-emerald-500/20"
                    >
                        <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                        <span className="text-sm font-bold uppercase tracking-widest text-emerald-400">System Live</span>
                    </div>
                </div>
            </header>

            {/* High Level Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { id: 'Projects', label: 'Active Projects', value: projects.length, icon: <Folder />, trend: '+2' },
                    { id: 'Members', label: 'Resources', value: '24', icon: <Users />, trend: 'Active' },
                    { id: 'Tasks', label: 'Tickets To Do', value: '18', icon: <Ticket />, trend: '-5' },
                    { id: 'Duration', label: 'Avg Duration', value: '45d', icon: <Clock />, trend: 'Optimal' },
                ].map((stat, i) => (
                    <motion.div 
                        key={i} 
                        whileHover={{ y: -5 }}
                        onClick={() => setDetailView(stat.id)}
                        className="glass-card p-8 rounded-[2.5rem] group cursor-pointer relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            {React.cloneElement(stat.icon, { size: 64 })}
                        </div>
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3 bg-white/5 rounded-2xl text-indigo-400">{stat.icon}</div>
                            <span className="text-[10px] font-black uppercase tracking-tighter px-2 py-1 bg-white/5 rounded-full text-slate-500">{stat.trend}</span>
                        </div>
                        <h2 className="text-4xl font-black mb-1">{stat.value}</h2>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
                    </motion.div>
                ))}
            </div>

            {/* Detailed Analytics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Tickets Chart */}
                <div className="lg:col-span-2 glass-panel p-10 rounded-[3rem]">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-2xl font-black mb-1">Ticket Velocity</h3>
                            <p className="text-sm text-slate-500">Tickets completed over time across all projects.</p>
                        </div>
                        <BarChart3 className="w-8 h-8 text-indigo-400 opacity-30" />
                    </div>
                    {renderChart([20, 45, 60, 30, 85, 40, 75])}
                </div>

                {/* Team Consumption */}
                <div className="glass-panel p-10 rounded-[3rem]">
                    <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                        <PieChart className="w-6 h-6 text-indigo-400" />
                        Resources
                    </h3>
                    <div className="space-y-6">
                        {[
                            { role: 'Frontend', count: 8, color: 'indigo' },
                            { role: 'Backend', count: 6, color: 'emerald' },
                            { role: 'DevOps', count: 4, color: 'blue' },
                            { role: 'QA/Tester', count: 4, color: 'purple' },
                            { role: 'UI/UX', count: 2, color: 'pink' },
                        ].map((r, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-slate-400 uppercase tracking-widest">{r.role}</span>
                                    <span>{r.count}</span>
                                </div>
                                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(r.count / 24) * 100}%` }}
                                        className={`h-full bg-${r.color}-500 shadow-[0_0_10px_rgba(79,70,229,0.5)]`} 
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Current Status Board */}
            <div className="glass-panel p-10 rounded-[3rem]">
                <div className="flex items-center justify-between mb-10">
                    <h3 className="text-3xl font-black tracking-tighter">Project Command Board</h3>
                    <div className="flex items-center gap-4">
                        <Filter className="w-5 h-5 text-slate-500" />
                        <select 
                            value={projectFilter} 
                            onChange={(e) => setProjectFilter(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-bold focus:outline-none focus:border-indigo-500"
                        >
                            <option value="All">All Projects</option>
                            {projects.map(p => <option key={p._id} value={p.name}>{p.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 border-b border-white/5">
                                <th className="pb-6 px-4">Workspace</th>
                                <th className="pb-6 px-4">Owner</th>
                                <th className="pb-6 px-4">To Do</th>
                                <th className="pb-6 px-4">In Progress</th>
                                <th className="pb-6 px-4">Completed</th>
                                <th className="pb-6 px-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {projects.filter(p => projectFilter === 'All' || p.name === projectFilter).map((p, i) => (
                                <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                                    <td className="py-8 px-4 font-black text-lg">{p.name}</td>
                                    <td className="py-8 px-4">
                                        <div className="flex items-center gap-3 text-slate-400 font-bold">
                                            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px] text-indigo-400">P</div>
                                            Teacher / {p.owner?.name || 'Lead'}
                                        </div>
                                    </td>
                                    <td className="py-8 px-4 font-mono text-indigo-400 font-bold">12</td>
                                    <td className="py-8 px-4 font-mono text-amber-400 font-bold">08</td>
                                    <td className="py-8 px-4 font-mono text-emerald-400 font-bold">45</td>
                                    <td className="py-8 px-4">
                                        <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest">On Track</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderDetailView = () => {
        if (detailView === 'System Health') {
            return (
                <div className="max-w-6xl mx-auto">
                    <button onClick={() => setDetailView(null)} className="mb-8 text-indigo-400 flex items-center gap-2 font-bold group">
                        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> 
                        Back to Command Center
                    </button>
                    <h1 className="text-5xl font-black tracking-tighter mb-12">System Diagnostics</h1>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { label: 'API Latency', value: '24ms', status: 'Optimal', color: 'emerald' },
                            { label: 'Server Load', value: '12%', status: 'Low', color: 'emerald' },
                            { label: 'DB Connections', value: '142', status: 'Active', color: 'indigo' },
                            { label: 'Uptime', value: '99.99%', status: 'Stable', color: 'emerald' },
                            { label: 'Error Rate', value: '0.02%', status: 'Minimal', color: 'emerald' },
                            { label: 'Cloud Sync', value: '1.2s', status: 'Live', color: 'indigo' },
                        ].map((d, i) => (
                            <div key={i} className="glass-panel p-8 rounded-3xl">
                                <p className="text-xs font-black uppercase text-slate-500 tracking-widest mb-4">{d.label}</p>
                                <h3 className="text-4xl font-black mb-2">{d.value}</h3>
                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-${d.color}-500/10 text-${d.color}-500 text-[10px] font-black uppercase`}>
                                    <div className={`w-1.5 h-1.5 rounded-full bg-${d.color}-500`} /> {d.status}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <div className="max-w-6xl mx-auto">
                <button onClick={() => setDetailView(null)} className="mb-8 text-indigo-400 flex items-center gap-2 font-bold group">
                    <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> 
                    Back to Command Center
                </button>
                <h1 className="text-5xl font-black tracking-tighter mb-12">Detailed Metrics: {detailView}</h1>
                <div className="glass-panel p-20 rounded-[3rem] text-center">
                    <Activity className="w-16 h-16 text-indigo-500 mx-auto mb-6 animate-pulse" />
                    <p className="text-2xl text-slate-400 font-bold italic">Gathering detailed resource data for {detailView}...</p>
                </div>
            </div>
        );
    };

    const renderSettings = () => (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-6xl font-black tracking-tighter mb-12">Personalize</h1>
            
            <div className="space-y-12">
                <div className="glass-panel p-12 rounded-[3.5rem]">
                    <div className="flex items-center justify-between mb-12">
                        <h3 className="text-3xl font-black flex items-center gap-3">
                            <Palette className="w-8 h-8 text-indigo-400" /> Theme Control
                        </h3>
                        <button 
                            onClick={() => dispatch(resetTheme())}
                            className="text-xs font-black uppercase tracking-[0.2em] bg-white/5 hover:bg-white/10 px-6 py-3 rounded-2xl border border-white/5 transition-all"
                        >
                            Reset Defaults
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {[
                            { label: 'Action Color', type: 'primary', value: primaryColor },
                            { label: 'Secondary Accent', type: 'secondary', value: secondaryColor },
                            { label: 'Background Layer', type: 'bg', value: bgColor },
                        ].map((p, i) => (
                            <div key={i} className="space-y-6">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest block">{p.label}</label>
                                <div className="flex items-center gap-4">
                                    <input 
                                        type="color" 
                                        value={p.value} 
                                        onChange={(e) => handleThemeChange(p.type, e.target.value)} 
                                        className="w-16 h-16 rounded-3xl bg-transparent border-4 border-white/5 cursor-pointer hover:scale-105 transition-transform" 
                                    />
                                    <span className="text-sm font-mono text-slate-400 font-bold uppercase">{p.value}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderMainContent = () => {
        if (activeTab === 'Dashboard') {
            return detailView ? renderDetailView() : renderDashboardOverview();
        }
        if (activeTab === 'Projects') return (
            <div className="max-w-7xl mx-auto space-y-12">
                <header className="flex justify-between items-center">
                    <h1 className="text-6xl font-black tracking-tighter">Project Hub</h1>
                    <button onClick={() => setIsModalOpen(true)} className="btn-primary px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3">
                        <Plus className="w-6 h-6" /> Launch Project
                    </button>
                </header>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {projects.map((project) => (
                        <motion.div 
                            key={project._id}
                            whileHover={{ y: -10 }}
                            className="glass-card group p-10 rounded-[3rem] relative overflow-hidden"
                            onClick={() => navigate(`/projects/${project._id}`)}
                        >
                            <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500">
                                <Briefcase className="w-8 h-8 text-indigo-400" />
                            </div>
                            <h3 className="text-3xl font-black mb-4">{project.name}</h3>
                            <p className="text-slate-500 leading-relaxed mb-10 line-clamp-2">{project.description || 'AI-assisted development workspace.'}</p>
                            <div className="flex items-center justify-between pt-8 border-t border-white/5">
                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Launch Board</span>
                                <ArrowUpRight className="w-6 h-6 text-indigo-400" />
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        );
        if (activeTab === 'Notifications') return <div className="text-center py-40 text-slate-500 italic font-bold">Nexus Inbox is currently synchronized and clear.</div>;
        if (activeTab === 'Settings') return renderSettings();
        return null;
    };

    return (
        <div className="min-h-screen flex overflow-hidden">
            {/* Sidebar Navigation */}
            <aside 
                style={{ backgroundColor: bgColor, borderColor: 'rgba(255,255,255,0.1)' }}
                className={`fixed left-0 top-0 bottom-0 border-r flex flex-col py-10 z-50 transition-all duration-500 ${isSidebarCollapsed ? 'w-24' : 'w-72'}`}
            >
                <div className="px-8 mb-16 flex items-center justify-between">
                    {!isSidebarCollapsed && (
                        <div className="flex items-center gap-4">
                            <div 
                                style={{ backgroundColor: primaryColor }}
                                className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xl"
                            >
                                <Zap className="w-7 h-7" style={{ color: primaryContrast }} />
                            </div>
                            <span className="font-black text-2xl tracking-tighter uppercase" style={{ color: bgContrast }}>Nexus</span>
                        </div>
                    )}
                    <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-3 hover:bg-white/5 rounded-2xl text-slate-500 transition-colors">
                        {isSidebarCollapsed ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-3">
                    {TABS.map((item, i) => (
                        <button 
                            key={i} 
                            onClick={() => { setActiveTab(item.label); setDetailView(null); }}
                            style={{ 
                                backgroundColor: activeTab === item.label ? primaryColor : 'transparent',
                                color: activeTab === item.label ? primaryContrast : bgContrast
                            }}
                            className={`w-full flex items-center gap-5 px-6 py-4 rounded-2xl transition-all duration-300 ${activeTab === item.label ? 'shadow-2xl' : 'hover:bg-white/5'}`}
                        >
                            {React.cloneElement(item.icon, { className: 'w-6 h-6' })}
                            {!isSidebarCollapsed && <span className="font-black text-sm uppercase tracking-widest">{item.label}</span>}
                        </button>
                    ))}
                </nav>

                <div className="mt-auto px-4">
                    <button 
                        onClick={() => dispatch(logout())}
                        style={{ color: bgContrast }}
                        className="w-full flex items-center gap-5 px-6 py-4 rounded-2xl hover:bg-red-500/10 hover:text-red-400 transition-all"
                    >
                        <LogOut className="w-6 h-6" />
                        {!isSidebarCollapsed && <span className="font-black text-sm uppercase tracking-widest">Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className={`flex-1 min-h-screen py-16 px-8 md:px-16 transition-all duration-500 overflow-y-auto ${isSidebarCollapsed ? 'ml-24' : 'ml-72'}`}>
                {renderMainContent()}
            </main>

            {/* AI Assistant */}
            <AIAssistant isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
            <motion.button 
                whileHover={{ scale: 1.1, rotate: 10 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsAiOpen(true)}
                className="fixed bottom-10 right-10 w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-600/50 z-[90] border border-white/10 group"
            >
                <BrainCircuit className="w-10 h-10" />
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 border-4 border-[#020617] rounded-full" />
            </motion.button>

            {/* Create Project Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/95 backdrop-blur-2xl" />
                        <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 30 }} className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-[4rem] shadow-2xl p-16">
                            <h2 className="text-5xl font-black mb-4">New Project</h2>
                            <p className="text-slate-500 text-lg mb-12">Initialize your next high-impact workspace.</p>
                            <form onSubmit={handleCreateProject} className="space-y-8">
                                <div className="space-y-3">
                                    <label className="text-xs font-black uppercase text-indigo-400 tracking-widest">Project Name</label>
                                    <input type="text" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-3xl py-6 px-8 text-white text-xl font-bold focus:outline-none focus:border-indigo-500" required />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-xs font-black uppercase text-indigo-400 tracking-widest">Vision Statement</label>
                                    <textarea value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-3xl py-6 px-8 text-white min-h-[160px] focus:outline-none focus:border-indigo-500" />
                                </div>
                                <button type="submit" className="btn-primary w-full py-7 rounded-[2rem] text-2xl font-black">Begin Development</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
