import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'YOUR_API_KEY');

export const suggestTaskDescription = async (req, res) => {
    try {
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ success: false, message: 'Please provide a task title' });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const prompt = `Act as a senior developer. Given the task title "${title}", write a concise, professional, and technical description for this task in a project management tool. Focus on what needs to be done and any technical considerations.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.status(200).json({ success: true, description: text });
    } catch (error) {
        console.error('AI Error:', error);
        res.status(500).json({ success: false, message: 'AI Assistant is currently busy. Please try again later.' });
    }
};

export const suggestProjectRoadmap = async (req, res) => {
    try {
        const { name, description } = req.body;
        
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const prompt = `Act as a project manager. For a project named "${name}" with description "${description}", suggest 5 initial tasks that should be added to the Kanban board to get started. Format as a bulleted list.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.status(200).json({ success: true, roadmap: text });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const chat = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const result = await model.generateContent(`You are Nexus AI, a premium assistant for a developer collaboration platform. Be professional, helpful, and concise. User asks: ${message}`);
        const response = await result.response;
        
        res.status(200).json({ success: true, reply: response.text() });
    } catch (error) {
        res.status(500).json({ success: false, message: 'AI connection failed' });
    }
};
