import { io } from 'socket.io-client';
import { TOKEN_STORAGE_KEY } from '../utils/constants.js';

let socketInstance = null;

export function getInterviewSocket() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return null;

  if (socketInstance && socketInstance.connected) {
    return socketInstance;
  }

  const url = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001';
  socketInstance = io(url, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });

  return socketInstance;
}

export function disconnectInterviewSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
