require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const app = require('./src/app');
const connectDB = require('./src/config/db');
const registerChat = require('./src/sockets/chat');
require('./src/events/listeners'); // EventEmitter listeners register karo

if (!process.env.JWT_SECRET) {
  console.error('[server] JWT_SECRET missing in .env');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });

registerChat(io);

connectDB().then(() => {
  server.listen(PORT, () => console.log(`[server] listening on http://localhost:${PORT}`));
});
