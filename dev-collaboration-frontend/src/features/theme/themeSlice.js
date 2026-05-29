import { createSlice } from '@reduxjs/toolkit';

const DEFAULTS = {
    primaryColor: '#4f46e5',
    secondaryColor: '#6366f1',
    bgColor: '#020617',
};

const getContrastColor = (hex) => {
    if (!hex) return '#ffffff';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#ffffff';
};

const initialState = {
    ...DEFAULTS,
    primaryContrast: '#ffffff',
    secondaryContrast: '#ffffff',
    bgContrast: '#ffffff'
};

const themeSlice = createSlice({
    name: 'theme',
    initialState,
    reducers: {
        setTheme: (state, action) => {
            const { primary, secondary, bg } = action.payload;
            if (primary) {
                state.primaryColor = primary;
                state.primaryContrast = getContrastColor(primary);
            }
            if (secondary) {
                state.secondaryColor = secondary;
                state.secondaryContrast = getContrastColor(secondary);
            }
            if (bg) {
                state.bgColor = bg;
                state.bgContrast = getContrastColor(bg);
            }
            
            updateCSSVariables(state);
        },
        resetTheme: (state) => {
            Object.assign(state, { ...initialState });
            updateCSSVariables(state);
        }
    },
});

const updateCSSVariables = (state) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', state.primaryColor);
    root.style.setProperty('--primary-contrast', state.primaryContrast);
    root.style.setProperty('--secondary-color', state.secondaryColor);
    root.style.setProperty('--secondary-contrast', state.secondaryContrast);
    root.style.setProperty('--bg-color', state.bgColor);
    root.style.setProperty('--bg-contrast', state.bgContrast);
    
    // Dynamic Shadow based on primary color
    root.style.setProperty('--primary-shadow', `${state.primaryColor}33`); // 20% opacity
};

export const { setTheme, resetTheme } = themeSlice.actions;
export default themeSlice.reducer;
