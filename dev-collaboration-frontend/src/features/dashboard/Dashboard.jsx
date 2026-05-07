import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Folder, Users, ArrowUpRight, Layout, Search, Loader2, LogOut, Bell, Settings, Zap, Grid, List as ListIcon } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getProjects, createProject } from '../projects/projectSlice';
import { logout } from '../auth/authSlice';

const Dashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { projects, isLoading } = useSelector((state) => state.projects);
    const { user } = useSelector((state) => state.auth);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [newProject, setNewProject] = useState({ name: '', description: '' });

    const TABS = [
        { icon: <Grid className="w-5 h-5" />, label: 'Dashboard' },
        { icon: <Folder className="w-5 h-5" />, label: 'Projects' },
        { icon: <Bell className="w-5 h-5" />, label: 'Notifications' },
        { icon: <Settings className="w-5 h-5" />, label: 'Settings' },
    ];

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

    const renderContent = () => {
        switch (activeTab) {
            case 'Projects':
            case 'Dashboard':
                return (
                    <div className="max-w-6xl mx-auto">
                        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
                            <div>
                                <h1 className="text-5xl font-black text-white tracking-tight mb-3">Hi, {user?.name.split(' ')[0]} 👋</h1>
                                <p className="text-slate-400 text-lg">Welcome to your AI collaboration workspace.</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="relative hidden lg:block">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input type="text" placeholder="Search projects..." className="bg-slate-900/50 border border-white/5 rounded-2xl py-3 pl-12 pr-6 focus:outline-none focus:border-indigo-500/50 w-64" />
                                </div>
                                <button 
                                    onClick={() => setIsModalOpen(true)}
                                    className="btn-primary h-12 px-8"
                                >
                                    <Plus className="w-5 h-5" />
                                    <span className="font-bold">New Project</span>
                                </button>
                            </div>
                        </header>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12 bento-grid">
                            {[
                                { label: 'Active Projects', value: projects.length, color: 'indigo' },
                                { label: 'Team Members', value: '12', color: 'emerald' },
                                { label: 'Tasks Completed', value: '48', color: 'blue' },
                                { label: 'AI Operations', value: '124', color: 'purple' },
                            ].map((stat, i) => (
                                <div key={i} className="glass-card p-6 rounded-3xl group">
                                    <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2">{stat.label}</p>
                                    <div className="flex items-end justify-between">
                                        <h2 className="text-3xl font-black text-white">{stat.value}</h2>
                                        <div className={`w-8 h-8 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
                                            <ArrowUpRight className={`w-4 h-4 text-${stat.color}-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform`} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Projects Section */}
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                Recent Projects
                                <span className="text-xs bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full">{projects.length}</span>
                            </h2>
                        </div>

                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-32 space-y-4">
                                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                                <p className="text-slate-500 font-bold animate-pulse">Fetching your workspace...</p>
                            </div>
                        ) : projects.length === 0 ? (
                            <div className="glass-panel p-20 rounded-[3rem] text-center">
                                <div className="w-20 h-20 bg-indigo-600/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-indigo-500/20">
                                    <Folder className="w-10 h-10 text-indigo-400" />
                                </div>
                                <h2 className="text-3xl font-bold text-white mb-4">Launch your first project</h2>
                                <p className="text-slate-500 text-lg max-w-md mx-auto mb-10">Start collaborating with your team and AI assistants by creating a high-impact project workspace.</p>
                                <button onClick={() => setIsModalOpen(true)} className="btn-primary mx-auto h-14 px-12 text-lg">Initialize Workspace</button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {projects.map((project) => (
                                    <motion.div 
                                        key={project._id}
                                        whileHover={{ y: -8, scale: 1.02 }}
                                        className="glass-card group p-8 rounded-[2rem] relative overflow-hidden"
                                        onClick={() => navigate(`/projects/${project._id}`)}
                                    >
                                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ArrowUpRight className="w-6 h-6 text-indigo-400" />
                                        </div>
                                        <div className="w-14 h-14 bg-indigo-600/10 rounded-2xl flex items-center justify-center mb-8 border border-indigo-500/20 group-hover:scale-110 transition-transform duration-500">
                                            <Layout className="w-7 h-7 text-indigo-400" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-indigo-400 transition-colors">{project.name}</h3>
                                        <p className="text-slate-500 text-sm leading-relaxed mb-8 line-clamp-2">{project.description || 'Harness the power of AI to build the future of software.'}</p>
                                        <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                            <div className="flex -space-x-2">
                                                <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#020617] flex items-center justify-center text-[10px] font-black">+{project.members?.length || 0}</div>
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 px-3 py-1 bg-indigo-500/10 rounded-full">Active</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            case 'Notifications':
                return (
                    <div className="max-w-4xl mx-auto">
                        <h1 className="text-4xl font-black text-white mb-8">Inbox</h1>
                        <div className="glass-panel p-12 rounded-[2rem] text-center">
                            <Bell className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                            <p className="text-slate-500">You're all caught up! No new notifications.</p>
                        </div>
                    </div>
                );
            case 'Settings':
                return (
                    <div className="max-w-4xl mx-auto">
                        <h1 className="text-4xl font-black text-white mb-8">Account Settings</h1>
                        <div className="glass-card p-8 rounded-3xl space-y-6">
                            <div className="flex items-center justify-between py-4 border-b border-white/5">
                                <div>
                                    <p className="font-bold text-white">Full Name</p>
                                    <p className="text-sm text-slate-500">{user?.name}</p>
                                </div>
                                <button className="text-indigo-400 font-bold text-sm">Edit</button>
                            </div>
                            <div className="flex items-center justify-between py-4 border-b border-white/5">
                                <div>
                                    <p className="font-bold text-white">Email Address</p>
                                    <p className="text-sm text-slate-500">{user?.email}</p>
                                </div>
                                <button className="text-indigo-400 font-bold text-sm">Edit</button>
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-[#020617] bg-mesh text-slate-200 dashboard-layout">
            {/* Sidebar Navigation */}
            <aside className="fixed left-0 top-0 bottom-0 w-20 md:w-64 bg-slate-900/50 backdrop-blur-3xl border-r border-white/5 flex flex-col items-center md:items-stretch py-8 z-50 sidebar">
                <div className="px-6 mb-12 flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                        <Zap className="w-6 h-6 text-white fill-white" />
                    </div>
                    <span className="hidden md:block font-black text-xl tracking-tighter text-white">DEVNEXUS</span>
                </div>

                <nav className="flex-1 px-4 space-y-2">
                    {TABS.map((item, i) => (
                        <button 
                            key={i} 
                            onClick={() => setActiveTab(item.label)}
                            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === item.label ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'}`}
                        >
                            {item.icon}
                            <span className="hidden md:block font-bold text-sm">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="mt-auto px-4">
                    <button 
                        onClick={() => dispatch(logout())}
                        className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="hidden md:block font-bold text-sm">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="pl-20 md:pl-64 py-12 px-6 md:px-12 main-content">
                {renderContent()}
            </main>

            {/* Create Project Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
                        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-xl bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl p-10 overflow-hidden">
                            <div className="absolute top-0 right-0 p-8">
                                <button onClick={() => setIsModalOpen(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors"><Plus className="w-6 h-6 rotate-45 text-slate-500" /></button>
                            </div>
                            <h2 className="text-4xl font-black text-white mb-2">New Workspace</h2>
                            <p className="text-slate-500 mb-10">Start your next big idea with AI-powered collaboration.</p>
                            
                            <form onSubmit={handleCreateProject} className="space-y-8">
                                <div className="space-y-3">
                                    <label className="text-xs font-black uppercase tracking-widest text-indigo-500">Project Name</label>
                                    <input type="text" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 text-white text-lg font-bold" placeholder="Cyberpunk 2077 Engine" required />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-xs font-black uppercase tracking-widest text-indigo-500">Mission Statement</label>
                                    <textarea value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 text-white min-h-[120px]" placeholder="Briefly describe the vision for this project..." />
                                </div>
                                <div className="flex gap-4 pt-6">
                                    <button type="submit" className="btn-primary flex-1 h-16 text-xl">Initialize Project</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
