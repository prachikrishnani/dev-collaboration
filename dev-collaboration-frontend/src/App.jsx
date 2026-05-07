import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { getMe } from './features/auth/authSlice';
import LoginPage from './features/auth/LoginPage';
import SignupPage from './features/auth/SignupPage';
import Dashboard from './features/dashboard/Dashboard';
import ProjectBoard from './features/projects/ProjectBoard';
import ProtectedRoute from './components/ProtectedRoute';

const App = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getMe());
    }, []); // Only run once on mount

    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            
            <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/projects/:projectId" element={<ProjectBoard />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<LoginPage />} />
        </Routes>
    );
};

export default App;
