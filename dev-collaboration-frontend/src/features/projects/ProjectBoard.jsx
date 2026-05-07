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

    const getColumnTasks = (status) => tasks.filter(task => task.status === status);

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
                    <div className="flex -space-x-2 mr-4">
                        {currentProject.members?.map((m, i) => (
                            <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#020617] flex items-center justify-center text-[10px] font-black uppercase ring-2 ring-indigo-500/10" title={m.name}>
                                {m.name.charAt(0)}
                            </div>
                        ))}
                    </div>
                    <button onClick={() => setIsInviteModalOpen(true)} className="btn-secondary h-10 px-4 text-sm">
                        <UserPlus className="w-4 h-4" />
                        Invite
                    </button>
                    <button onClick={() => setIsModalOpen(true)} className="btn-primary h-10 px-4 text-sm">
                        <Plus className="w-4 h-4" />
                        New Task
                    </button>
                </div>
            </header>

            {/* Sub-header (Filters/Search) */}
            <div className="h-12 border-b border-white/5 bg-slate-900/20 flex items-center px-8 justify-between">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                        <Filter className="w-3 h-3" />
                        Filter
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                        <Search className="w-3 h-3" />
                        Search
                    </div>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 animate-pulse">
                    <Sparkles className="w-3 h-3" />
                    AI Assistant Active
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
                                            {getColumnTasks(column.id).map((task, index) => (
                                                <Draggable key={task._id} draggableId={task._id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={`glass-card p-5 rounded-2xl group relative ${
                                                                snapshot.isDragging ? 'rotate-2 scale-105 border-indigo-500/40 bg-slate-800 shadow-2xl z-50' : ''
                                                            }`}
                                                        >
                                                            <div className="flex items-start justify-between mb-3">
                                                                <h4 className="text-[13px] font-bold text-slate-200 leading-snug group-hover:text-indigo-400 transition-colors">{task.title}</h4>
                                                                <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/5 rounded-md transition-all">
                                                                    <MoreHorizontal className="w-4 h-4 text-slate-500" />
                                                                </button>
                                                            </div>
                                                            
                                                            {task.description && (
                                                                <p className="text-[11px] text-slate-500 mb-5 line-clamp-2 leading-relaxed">
                                                                    {task.description}
                                                                </p>
                                                            )}

                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-3">
                                                                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                                                                        task.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                                        task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                                    }`}>
                                                                        {task.priority}
                                                                    </span>
                                                                    <span className="text-[9px] font-bold text-slate-600 flex items-center gap-1">
                                                                        <Clock className="w-3 h-3" />
                                                                        Oct 24
                                                                    </span>
                                                                </div>
                                                                <div className="w-6 h-6 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center text-[9px] font-black uppercase text-indigo-400">
                                                                    {task.assignee?.name?.charAt(0) || 'U'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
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
