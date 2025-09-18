const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');
const path = require('path');

const app = express();
const server = createServer(app);

let counter = 0;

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

let serverCommClient; // For server-to-server communication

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
  console.log('Redis adapter connected for Service One');

  // Create dedicated Redis client for server-to-server communication
  serverCommClient = createClient({ url: redisUrl });
  await serverCommClient.connect();
  console.log('Service One server-to-server communication ready');
}

io.on('connection', (socket) => {
  console.log('Client connected to Service One:', socket.id);
  
  socket.emit('counter_update', counter);
  
  socket.on('increment_counter', () => {
    counter++;
    console.log(`Counter incremented to: ${counter}`);

    // Update local clients
    socket.emit('counter_update', counter);

    // Send to other servers via dedicated server-to-server channel
    if (serverCommClient) {
      const serverMessage = JSON.stringify({ count: counter, timestamp: new Date().toISOString() });
      serverCommClient.publish('server:counter_update', serverMessage);
      console.log(`Published server-to-server message: ${serverMessage}`);
    }
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected from Service One:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

setupRedis().then(() => {
  server.listen(PORT, () => {
    console.log(`Service One running on http://localhost:${PORT}`);
  });
}).catch(console.error);