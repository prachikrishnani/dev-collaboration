import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Get projects
export const getProjects = createAsyncThunk(
    'projects/getProjects',
    async (_, thunkAPI) => {
        try {
            const response = await api.get('/projects');
            return response.data.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data.message);
        }
    }
);

// Create project
export const createProject = createAsyncThunk(
    'projects/createProject',
    async (projectData, thunkAPI) => {
        try {
            const response = await api.post('/projects', projectData);
            return response.data.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data.message);
        }
    }
);

// Get single project
export const getProject = createAsyncThunk(
    'projects/getProject',
    async (id, thunkAPI) => {
        try {
            const response = await api.get(`/projects/${id}`);
            return response.data.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data.message);
        }
    }
);

const initialState = {
    projects: [],
    currentProject: null,
    isLoading: false,
    isError: false,
    message: '',
};

export const projectSlice = createSlice({
    name: 'projects',
    initialState,
    reducers: {
        setCurrentProject: (state, action) => {
            state.currentProject = action.payload;
        },
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.message = '';
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getProjects.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getProjects.fulfilled, (state, action) => {
                state.isLoading = false;
                state.projects = action.payload;
            })
            .addCase(getProjects.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createProject.fulfilled, (state, action) => {
                state.projects.push(action.payload);
            })
            .addCase(getProject.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getProject.fulfilled, (state, action) => {
                state.isLoading = false;
                state.currentProject = action.payload;
            })
            .addCase(getProject.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    }
});

export const { setCurrentProject, reset } = projectSlice.actions;
export default projectSlice.reducer;
