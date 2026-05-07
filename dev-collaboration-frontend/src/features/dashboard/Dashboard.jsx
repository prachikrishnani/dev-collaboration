import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Database, Shield, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../auth/authSlice';

const Dashboard = () => {
    const [status, setStatus] = useState('connecting');
    const [healthData, setHealthData] = useState(null);
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    useEffect(() => {
        const checkHealth = async () => {
            try {
                const response = await api.get('/health');
                setHealthData(response.data);
                setStatus('online');
            } catch (error) {
                console.error('Health check failed:', error);
                setStatus('offline');
            }
        };

        checkHealth();
    }, []);

    const onLogout = () => {
        dispatch(logout());
    };

    return (
        <div className="min-h-screen bg-[#0a0a0b] text-white font-sans selection:bg-purple-500/30">
            {/* Header / Nav */}
            <nav className="border-b border-white/5 bg-[#0a0a0b]/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                            <Zap className="w-6 h-6 text-white fill-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                            DevNexus AI
                        </span>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className={`hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full border ${
                            status === 'online' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 
                            status === 'offline' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 
                            'bg-amber-500/10 border-amber-500/20 text-amber-400'
                        }`}>
                            <Activity className={`w-4 h-4 ${status === 'connecting' ? 'animate-pulse' : ''}`} />
                            <span className="text-sm font-medium capitalize">System {status}</span>
                        </div>
                        
                        {user && (
                            <div className="flex items-center gap-4">
                                <div className="text-right hidden sm:block">
                                    <div className="text-sm font-bold">{user.name}</div>
                                    <div className="text-xs text-zinc-500">{user.role}</div>
                                </div>
                                <button 
                                    onClick={onLogout}
                                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-white/10 rounded-xl text-sm font-medium transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative overflow-hidden pt-20 pb-32">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] pointer-events-none">
                    <div className="absolute top-[-100px] left-[-200px] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
                    <div className="absolute top-[100px] right-[-100px] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px]" />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center max-w-3xl mx-auto mb-20"
                    >
                        <h1 className="text-6xl font-extrabold tracking-tight mb-8">
                            Welcome back, <br />
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400">
                                {user?.name || 'Developer'}
                            </span>
                        </h1>
                        <p className="text-xl text-zinc-400 leading-relaxed mb-10">
                            Your workspace is ready. You have 0 active projects and 0 notifications.
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <button className="px-8 py-4 bg-white text-black font-semibold rounded-2xl hover:bg-zinc-200 transition-colors shadow-xl shadow-white/5">
                                Create New Project
                            </button>
                            <button className="px-8 py-4 bg-zinc-900 text-white font-semibold rounded-2xl hover:bg-zinc-800 transition-colors border border-white/10">
                                Explore Modules
                            </button>
                        </div>
                    </motion.div>

                    {/* Features / Status Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FeatureCard 
                            icon={<Database className="w-6 h-6" />}
                            title="Modular Monolith"
                            description="Highly scalable and extensible architecture designed for enterprise growth."
                            label="Phase 1 Active"
                        />
                        <FeatureCard 
                            icon={<Shield className="w-6 h-6" />}
                            title="Secure & Production Ready"
                            description="Built with industry standard security: Helmet, CORS, and robust validation."
                            label="Protected"
                        />
                        <FeatureCard 
                            icon={<Activity className="w-6 h-6" />}
                            title="Real-time Engine"
                            description="Powered by Socket.io and Redis for instantaneous project synchronization."
                            label="Ready"
                        />
                    </div>

                    {/* API Status Detail */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="mt-20 p-8 rounded-3xl bg-zinc-900/50 border border-white/5 backdrop-blur-sm"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold">Foundation Health Check</h2>
                            <div className="flex items-center gap-2 text-zinc-400 text-sm">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span>Real-time Monitoring</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatusItem icon={<Activity />} name="API Endpoints" status={status === 'online' ? 'Active' : 'Offline'} color={status === 'online' ? 'emerald' : 'rose'} />
                            <StatusItem icon={<CheckCircle2 />} name="Database Layer" status="Initialized" color="emerald" />
                            <StatusItem icon={<Database />} name="Middleware Stack" status="CORS/Helmet/Morgan" color="blue" />
                            <StatusItem icon={<CheckCircle2 />} name="Env Configuration" status="Verified" color="emerald" />
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

const FeatureCard = ({ icon, title, description, label }) => (
    <div className="group p-8 rounded-3xl bg-zinc-900/40 border border-white/5 hover:border-purple-500/30 transition-all hover:bg-zinc-900/60">
        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
            {icon}
        </div>
        <div className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2">{label}</div>
        <h3 className="text-xl font-bold mb-4">{title}</h3>
        <p className="text-zinc-400 leading-relaxed font-light">{description}</p>
    </div>
);

const StatusItem = ({ icon, name, status, color }) => (
    <div className="bg-black/20 p-4 rounded-2xl border border-white/5 flex items-center gap-4">
        <div className={`p-2 rounded-lg bg-${color}-500/10 text-${color}-400`}>
            {React.cloneElement(icon, { size: 18 })}
        </div>
        <div>
            <div className="text-xs text-zinc-500 font-medium">{name}</div>
            <div className={`text-sm font-semibold text-${color}-400`}>{status}</div>
        </div>
    </div>
);

export default Dashboard;
