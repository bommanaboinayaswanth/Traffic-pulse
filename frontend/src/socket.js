import { io } from 'socket.io-client';

// Set VITE_BACKEND_URL in a .env file (frontend/.env) when deploying,
// e.g. VITE_BACKEND_URL=https://your-backend.onrender.com
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const socket = io(BACKEND_URL, { autoConnect: true });
export const BACKEND_BASE = BACKEND_URL;
