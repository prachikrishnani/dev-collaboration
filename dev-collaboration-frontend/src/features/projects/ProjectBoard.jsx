import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MoreHorizontal, Layout, CheckCircle2, Clock, AlertCircle, UserPlus, Loader2, ArrowLeft, Search, Filter, Sparkles, ChevronRight } from 'lucide-react';
import { getTasks, updateTaskStatus, reorderTasks, updateLocalTask } from './taskSlice';
import { getProject } from './projectSlice';
import { useSocket } from '../../hooks/useSocket';
import CreateTaskModal from './CreateTaskModal';
import InviteMemberModal from './InviteMemberModal';
import TaskDetailModal from './TaskDetailModal';

const COLUMNS = [
    { id: 'todo', title: 'To Do', icon: <div className="w-2 h-2 rounded-full bg-slate-400" /> },
    { id: 'in-progress', title: 'In Progress', icon: <div className="w-2 h-2 rounded-full bg-amber-400" /> },
    { id: 'review', title: 'In Review', icon: <div className="w-2 h-2 rounded-full bg-indigo-400" /> },
    { id: 'done', title: 'Done', icon: <div className="w-2 h-2 rounded-full bg-emerald-400" /> },
];

const ProjectBoard = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { tasks, isLoading } = useSelector((state) => state.tasks);
    const { currentProject } = useSelector((state) => state.projects);
    const { emitTaskMove } = useSocket(projectId);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterPriority, setFilterPriority] = useState('all');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const getDueDateStyle = (dueDate) => {
        if (!dueDate) return { color: 'text-slate-600', bg: '' };
        const today = new Date();
        const due = new Date(dueDate);
        today.setHours(0,0,0,0);
        due.setHours(0,0,0,0);

        if (due < today) return { color: 'text-red-400', bg: 'bg-red-500/5 border-red-500/20' };
        if (due.getTime() === today.getTime()) return { color: 'text-amber-400', bg: 'bg-amber-500/5 border-amber-500/20' };
        return { color: 'text-emerald-400', bg: '' };
    };

    const handleTaskUpdate = (updatedTask) => {
        dispatch(updateLocalTask(updatedTask));
        setSelectedTask(updatedTask);
    };

    useEffect(() => {
        if (projectId) {
            dispatch(getTasks(projectId));
            dispatch(getProject(projectId));
        }
    }, [projectId, dispatch]);

    const onDragEnd = (result) => {
        const { destination, source, draggableId } = result;
        if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) return;

        const movedTask = tasks.find(t => t._id === draggableId);
        const updatedTask = { ...movedTask, status: destination.droppableId, order: destination.index };
        
        dispatch(updateLocalTask(updatedTask));
        emitTaskMove(updatedTask, projectId);
        dispatch(updateTaskStatus({ id: draggableId, status: destination.droppableId, order: destination.index }));
    };

    const getColumnTasks = (status) => tasks.filter(task => {
        const matchesStatus = task.status === status;
        const matchesSearch = task.title.toLowerCase().includes(debouncedSearch.toLowerCase());
        const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
        return matchesStatus && matchesSearch && matchesPriority;
    });

    if (isLoading || !currentProject) {
        return (
            <div className="h-screen bg-[#020617] flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Synchronizing Workspace...</p>
            </div>
        );
    }

    return (
        <div className="h-screen bg-[#020617] text-slate-200 flex flex-col overflow-hidden">
            <CreateTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} projectId={projectId} />
            <InviteMemberModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} projectId={projectId} />

            {/* Board Navigation Header */}
            <header className="h-16 border-b border-white/5 bg-slate-900/50 backdrop-blur-3xl flex items-center justify-between px-6 z-40">
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/')} className="p-2 hover:bg-white/5 rounded-xl transition-colors group">
                        <ArrowLeft className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
                    </button>
                    <div className="h-6 w-[1px] bg-white/10" />
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-xs font-black shadow-lg shadow-indigo-600/20">
                            {currentProject.name.charAt(0)}
                        </div>
                        <h1 className="font-bold text-white tracking-tight">{currentProject.name}</h1>
                        <ChevronRight className="w-4 h-4 text-slate-600" />
                        <span className="text-sm font-medium text-slate-500">Kanban Board</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex -space-x-2 mr-6">
                        {currentProject.members?.map((m, i) => (
                            <motion.div 
                                key={i} 
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="w-10 h-10 rounded-xl bg-slate-800 border-2 border-[#020617] flex items-center justify-center text-[10px] font-black uppercase ring-1 ring-white/5 shadow-xl cursor-help hover:z-10 hover:-translate-y-1 transition-all" 
                                title={m.name}
                            >
                                {m.name.charAt(0)}
                            </motion.div>
                        ))}
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => setIsInviteModalOpen(true)} 
                            className="bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border border-white/5 transition-all flex items-center gap-2"
                        >
                            <UserPlus className="w-4 h-4 text-indigo-400" /> Invite
                        </button>
                        <button 
                            onClick={() => setIsModalOpen(true)} 
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 transition-all flex items-center gap-2 active:scale-95"
                        >
                            <Plus className="w-4 h-4" /> New Task
                        </button>
                    </div>
                </div>
            </header>

            {/* Sub-header (Filters/Search) */}
            <div className="h-14 border-b border-white/5 bg-slate-900/20 flex items-center px-8 justify-between">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3">
                        <Search className="w-4 h-4 text-slate-500" />
                        <input 
                            type="text" 
                            placeholder="Search tickets..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none text-xs font-bold text-white focus:outline-none placeholder:text-slate-600 w-48"
                        />
                    </div>
                    <div className="h-4 w-[1px] bg-white/5" />
                    <div className="flex items-center gap-3">
                        <Filter className="w-4 h-4 text-slate-500" />
                        <select 
                            value={filterPriority}
                            onChange={(e) => setFilterPriority(e.target.value)}
                            className="bg-transparent border-none text-xs font-bold text-slate-400 focus:outline-none uppercase tracking-widest cursor-pointer"
                        >
                            <option value="all">All Priorities</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                        </select>
                    </div>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-4 py-1.5 rounded-full border border-indigo-500/10 shadow-lg">
                    <Sparkles className="w-3.5 h-3.5" /> AI Engine Synced
                </div>
            </div>

            {/* Kanban Board */}
            <main className="flex-1 overflow-x-auto p-8 kanban-scroll kanban-container">
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-8 h-full min-w-max">
                        {COLUMNS.map((column) => (
                            <div key={column.id} className="w-[320px] flex flex-col h-full rounded-3xl bg-slate-900/30 border border-white/5 overflow-hidden kanban-column">
                                <div className="p-5 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
                                    <div className="flex items-center gap-3">
                                        {column.icon}
                                        <h3 className="font-bold text-sm tracking-tight text-white">{column.title}</h3>
                                        <span className="text-[10px] font-black text-slate-600 bg-white/5 px-2 py-0.5 rounded-md">
                                            {getColumnTasks(column.id).length}
                                        </span>
                                    </div>
                                    <button className="text-slate-600 hover:text-white transition-colors">
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>

                                <Droppable droppableId={column.id}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={`flex-1 p-4 space-y-4 overflow-y-auto transition-colors ${snapshot.isDraggingOver ? 'bg-indigo-500/5' : ''}`}
                                        >
                                            {getColumnTasks(column.id).map((task, index) => {
                                                const dateStyle = getDueDateStyle(task.dueDate);
                                                return (
                                                    <Draggable key={task._id} draggableId={task._id} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                className={`glass-card p-5 rounded-2xl group relative cursor-pointer transition-all active:scale-[0.98] ${dateStyle.bg} ${
                                                                    snapshot.isDragging ? 'rotate-2 scale-105 border-indigo-500/40 bg-slate-800 shadow-2xl z-[60]' : 'z-10'
                                                                }`}
                                                            >
                                                                {/* Dedicated Click Layer */}
                                                                <div 
                                                                    className="absolute inset-0 z-0" 
                                                                    onMouseDown={(e) => {
                                                                        console.log("Ticket Clicked:", task.title);
                                                                        setSelectedTask(task);
                                                                    }}
                                                                />
                                                                
                                                                <div {...provided.dragHandleProps} className="relative z-10 flex items-start justify-between mb-3 pointer-events-none">
                                                                    <h4 className="text-[13px] font-bold text-slate-200 leading-snug group-hover:text-indigo-400 transition-colors pointer-events-auto">{task.title}</h4>
                                                                    <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/5 rounded-md transition-all pointer-events-auto">
                                                                        <MoreHorizontal className="w-4 h-4 text-slate-500" />
                                                                    </button>
                                                                </div>
                                                                
                                                                {task.description && (
                                                                    <p className="relative z-10 text-[11px] text-slate-500 mb-5 line-clamp-2 leading-relaxed pointer-events-none">
                                                                        {task.description}
                                                                    </p>
                                                                )}

                                                                <div className="relative z-10 flex items-center justify-between pointer-events-none">
                                                                    <div className="flex items-center gap-3">
                                                                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                                                                            task.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                                            task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                                        }`}>
                                                                            {task.priority}
                                                                        </span>
                                                                        {task.dueDate && (
                                                                            <span className={`text-[9px] font-bold flex items-center gap-1 ${dateStyle.color}`}>
                                                                                <Clock className="w-3 h-3" />
                                                                                {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="w-6 h-6 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center text-[9px] font-black uppercase text-indigo-400">
                                                                        {task.assignee?.name?.charAt(0) || 'U'}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                );
                                            })}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        ))}
                    </div>
                </DragDropContext>
            </main>
        </div>
    );
};

export default ProjectBoard;
