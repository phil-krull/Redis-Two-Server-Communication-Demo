const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');
const path = require('path');

const app = express();
const server = createServer(app);

app.use(express.static(path.join(__dirname, '../client')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

async function setupRedis() {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  const pubClient = createClient({ url: redisUrl });
  const subClient = pubClient.duplicate();

  pubClient.on('error', (err) => console.log('Redis Pub Client Error:', err));
  subClient.on('error', (err) => console.log('Redis Sub Client Error:', err));

  await Promise.all([
    pubClient.connect(),
    subClient.connect()
  ]);

  io.adapter(createAdapter(pubClient, subClient));
  console.log('Redis adapter connected for Service Two');
}

io.on('connection', (socket) => {
  console.log('Client connected to Service Two:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected from Service Two:', socket.id);
  });
});

const PORT = process.env.PORT || 3002;

setupRedis().then(() => {
  server.listen(PORT, () => {
    console.log(`Service Two running on http://localhost:${PORT}`);
  });
}).catch(console.error);