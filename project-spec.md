# AI-Powered Developer Collaboration Platform

## 📌 Project Overview
Build a scalable MERN stack application for developer collaboration including:
- Project management (Kanban)
- Real-time chat
- Notifications
- AI-powered assistant

---

## 🧱 Tech Stack

### Frontend
- React (Vite)
- Redux Toolkit
- Axios
- Socket.io-client

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- Redis (later phase)
- Socket.io
- BullMQ (for async jobs)

---

## 📁 Folder Structure

### Backend (`dev-collaboration-backend`)
src/
├── config/
├── middlewares/
├── modules/
├── utils/
├── app.js
server.js

---

### Frontend (`dev-collaboration-frontend`)
src/
├── app/
├── components/
├── features/
├── hooks/
├── routes/
├── services/

---

## 🧩 Backend Architecture Pattern

module/
├── controller.js
├── service.js
├── repository.js
├── model.js
├── routes.js
├── validation.js

---

## 🚀 Phase 1 Requirements

### Backend
- Express setup
- Middleware: cors, helmet, morgan
- MongoDB connection
- GET /api/health

### Frontend
- Axios setup
- Call /api/health

---

## 📦 Environment Variables

PORT=5000
MONGO_URI=your_mongodb_connection

---

## 🎯 Goal

Establish a strong, scalable foundation for a production-grade MERN application.
