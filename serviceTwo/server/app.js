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

let lastKnownCounter = 0;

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

  // Create dedicated Redis client for server-to-server communication
  const serverCommClient = createClient({ url: redisUrl });
  await serverCommClient.connect();

  // Listen for server-to-server counter updates
  serverCommClient.subscribe('server:counter_update', (message) => {
    console.log(`Service Two server received server message: ${message}`);

    try {
      const data = JSON.parse(message);
      const count = data.count;

      console.log(`Service Two server received counter_broadcasted: ${count}`);

      // Server-side validation
      if (typeof count === 'number' && count >= 0) {
        lastKnownCounter = count;
        console.log(`Service Two server validated and stored counter: ${count}`);

        // Broadcast to all connected clients on this server
        io.emit('display_counter', count);
      } else {
        console.log(`Service Two server rejected invalid counter: ${count}`);
      }
    } catch (err) {
      console.log('Error parsing server message:', err.message);
    }
  });

  console.log('Service Two listening for server-to-server messages');
}

io.on('connection', (socket) => {
  console.log('Client connected to Service Two:', socket.id);

  // Send current counter value to new clients (demonstrates server-side state)
  if (lastKnownCounter > 0) {
    console.log(`Sending current counter value (${lastKnownCounter}) to new client: ${socket.id}`);
    socket.emit('display_counter', lastKnownCounter);
  }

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