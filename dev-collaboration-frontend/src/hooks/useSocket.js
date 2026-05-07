import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { updateLocalTask } from '../features/projects/taskSlice';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useSocket = (projectId) => {
    const socketRef = useRef(null);
    const dispatch = useDispatch();

    useEffect(() => {
        if (!projectId) return;

        // Initialize socket connection
        socketRef.current = io(SOCKET_URL, {
            withCredentials: true,
        });

        // Join project room
        socketRef.current.emit('join-project', projectId);

        // Listen for task updates from other users
        socketRef.current.on('task-updated', (data) => {
            console.log('Task updated via socket:', data);
            dispatch(updateLocalTask(data.task));
        });

        // Clean up on unmount
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [projectId, dispatch]);

    const emitTaskMove = (task, projectId) => {
        if (socketRef.current) {
            socketRef.current.emit('task-moved', { task, projectId });
        }
    };

    return { emitTaskMove };
};
