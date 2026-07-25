require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const cookieParser = require('cookie-parser'); // NEW: Required for Refresh Tokens

const app = express();
const server = http.createServer(app);

// --- STRICT CORS CONFIGURATION ---
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true, // NEW: Required to send/receive cookies
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));

app.use(express.json());
app.use(cookieParser()); // NEW: Reads the HttpOnly cookie

// --- DATABASE CONNECTION ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB Connection Error: ', err));

// --- ROUTES ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/boards', require('./routes/boards'));
app.use('/api/lists', require('./routes/lists'));
app.use('/api/cards', require('./routes/cards'));

// --- SOCKET.IO REAL-TIME SETUP ---
const io = new Server(server, {
    cors: { 
      origin: "http://localhost:5173", 
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE"] 
    }
});

io.on('connection', (socket) => {
  socket.on('joinBoard', (boardId) => socket.join(boardId));
  socket.on('cardMoved', (data) => socket.to(data.boardId).emit('cardMoved', data));
  socket.on('cardAdded', (data) => socket.to(data.boardId).emit('cardAdded', data.card || data));
  socket.on('cardDeleted', (data) => socket.to(data.boardId).emit('cardDeleted', data));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));