import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Get tasks by project
export const getTasks = createAsyncThunk(
    'tasks/getTasks',
    async (projectId, thunkAPI) => {
        try {
            const response = await api.get(`/tasks/project/${projectId}`);
            return response.data.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data.message);
        }
    }
);

// Create task
export const createTask = createAsyncThunk(
    'tasks/createTask',
    async (taskData, thunkAPI) => {
        try {
            const response = await api.post('/tasks', taskData);
            return response.data.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data.message);
        }
    }
);

// Update task status (for drag & drop)
export const updateTaskStatus = createAsyncThunk(
    'tasks/updateStatus',
    async ({ id, status, order }, thunkAPI) => {
        try {
            const response = await api.put(`/tasks/${id}`, { status, order });
            return response.data.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data.message);
        }
    }
);

const initialState = {
    tasks: [],
    isLoading: false,
    isError: false,
    message: '',
};

export const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        updateLocalTask: (state, action) => {
            const index = state.tasks.findIndex(t => t._id === action.payload._id);
            if (index !== -1) {
                state.tasks[index] = action.payload;
            } else {
                state.tasks.push(action.payload);
            }
        },
        reorderTasks: (state, action) => {
            state.tasks = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getTasks.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getTasks.fulfilled, (state, action) => {
                state.isLoading = false;
                state.tasks = action.payload;
            })
            .addCase(createTask.fulfilled, (state, action) => {
                state.tasks.push(action.payload);
            });
    }
});

export const { updateLocalTask, reorderTasks } = taskSlice.actions;
export default taskSlice.reducer;
