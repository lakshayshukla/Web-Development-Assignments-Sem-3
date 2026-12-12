const Message = require('../models/Message');
const { verifyToken, extractToken } = require('../utils/token');
const appEvents = require('../events/appEvents');

module.exports = function registerChat(io) {
  // JWT handshake auth: auth.token ya Authorization header ya cookie
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || extractToken(socket.handshake.headers);
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = verifyToken(token);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { id: userId, username } = socket.user;
    console.log(`User connected: ${socket.id}`);

    socket.on('joinRoom', async (room = 'general') => {
      room = String(room).trim() || 'general';
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);

      const history = await Message.find({ room }).sort({ createdAt: -1 }).limit(50).lean();
      socket.emit('history', history.reverse());
      socket.to(room).emit('systemMessage', { room, text: `${username} joined the room` });
    });

    socket.on('leaveRoom', (room = 'general') => {
      socket.leave(room);
      console.log(`${socket.id} left room ${room}`);
      socket.to(room).emit('systemMessage', { room, text: `${username} left the room` });
    });

    socket.on('chatMessage', async ({ room = 'general', text } = {}) => {
      if (!text || !String(text).trim() || !socket.rooms.has(room)) return;
      const msg = await Message.create({ room, sender: userId, username, text: String(text).trim() });
      console.log(`[${room}] ${username}: ${msg.text}`);
      appEvents.emit('chat:message', msg);
      io.to(room).emit('chatMessage', { room, username, text: msg.text, createdAt: msg.createdAt });
    });

    socket.on('typing', ({ room = 'general' } = {}) => socket.to(room).emit('typing', { room, username }));

    socket.on('disconnect', () => console.log(`User disconnected: ${socket.id}`));
  });
};
