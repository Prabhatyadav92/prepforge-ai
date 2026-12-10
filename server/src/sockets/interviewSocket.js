import InterviewSession from '../models/InterviewSession.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Configures Socket.io with JWT handshake authentication and live interview room events.
 */
export function initSocketIO(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Socket authentication required'));
    }
    try {
      const decoded = verifyToken(token);
      socket.user = decoded;
      return next();
    } catch {
      return next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('interview:join', async ({ sessionId }) => {
      if (!sessionId) return;
      const owned = await InterviewSession.exists({
        _id: sessionId,
        user: socket.user.id,
      });
      if (owned) {
        socket.join(`interview:${sessionId}`);
        socket.emit('interview:joined', { sessionId });
      }
    });

    socket.on('interview:leave', ({ sessionId }) => {
      if (sessionId) {
        socket.leave(`interview:${sessionId}`);
      }
    });
  });
}
