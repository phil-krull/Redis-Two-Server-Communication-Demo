# Socket.IO Redis Two-Server Communication Demo

This project demonstrates real-time communication between two Socket.IO servers using Redis as a message broker. It showcases different architectural approaches for server-to-server communication patterns.

## 🏗️ Architecture Overview

The project consists of two identical services that communicate via Redis:

- **Service One (Port 3001)** - Counter control interface with increment button
- **Service Two (Port 3002)** - Counter display interface with real-time updates
- **Redis** - Message broker enabling communication between server instances

## 🌿 Branch Structure

This repository contains multiple implementations demonstrating different communication patterns:

### `client->server->client` Branch
**Direct Redis broadcast architecture**
- ✅ Lower latency (fewer hops)
- ✅ Simpler architecture
- ❌ No server-side validation
- ❌ No server state management

**Flow:** Service One client → Service One server → Redis → Service Two clients

### `client->server->server->client` Branch
**Server-to-server communication architecture**
- ✅ Server-side validation and logging
- ✅ State management and persistence
- ✅ Centralized business logic
- ❌ Higher latency (additional hop)

**Flow:** Service One client → Service One server → Redis → Service Two server → Service Two clients

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose (recommended)
- Redis (for local development)

### Using Docker (Recommended)

```bash
# Clone and switch to desired branch
git clone <repository-url>
cd socket-redis-2-servers
git checkout client->server->client  # or client->server->server->client

# Start all services
npm run docker:up

# Open in browser
# http://localhost:3001 (Service One - Counter Control)
# http://localhost:3002 (Service Two - Counter Display)
```

### Local Development

```bash
# Switch to desired branch
git checkout client->server->client

# Install dependencies
npm install

# Start Redis
redis-server

# Terminal 1: Start Service One
npm run dev:service1

# Terminal 2: Start Service Two
npm run dev:service2
```

## 🧪 Testing the Implementation

1. **Start services** using Docker or local development setup
2. **Open Service One** at http://localhost:3001 (has increment button)
3. **Open Service Two** at http://localhost:3002 (displays counter)
4. **Click increment** in Service One
5. **Verify updates** appear in Service Two with animation
6. **Check logs** to see communication flow

## 🔧 Available Commands

```bash
# Docker commands
npm run docker:up          # Start all services
npm run docker:up:detached # Run in background
npm run docker:logs        # View live logs
npm run docker:down        # Stop services
npm run docker:restart     # Restart services
npm run docker:clean       # Complete cleanup

# Local development
npm run dev:service1        # Start Service One with auto-reload
npm run dev:service2        # Start Service Two with auto-reload
npm run start:service1      # Start Service One (production)
npm run start:service2      # Start Service Two (production)
```

## 🏛️ Technical Architecture

### Components
- **Express.js** - Web server framework
- **Socket.IO** - Real-time bidirectional communication
- **Redis** - In-memory data store and message broker
- **Docker** - Containerization and orchestration

### Communication Patterns
- **Socket.IO Redis Adapter** - Enables multi-server Socket.IO scaling
- **Real-time Events** - Instant counter updates across services
- **Cross-Origin Support** - CORS configuration for development

### Security Features
- Non-root Docker containers
- Environment variable configuration
- Isolated Docker networking
- Input validation (server->server->client branch)

## 📁 Project Structure

```
├── serviceOne/
│   ├── server/app.js       # Service One server
│   └── client/index.html   # Service One client interface
├── serviceTwo/
│   ├── server/app.js       # Service Two server
│   └── client/index.html   # Service Two client interface
├── docker-compose.yml      # Docker orchestration
├── Dockerfile             # Node.js container definition
├── package.json           # Dependencies and scripts
└── CLAUDE.md              # Development documentation
```

## 🎯 Use Cases

This project demonstrates patterns useful for:

- **Multi-server chat applications**
- **Real-time collaborative tools**
- **Live dashboards and monitoring**
- **Gaming servers with multiple instances**
- **Event-driven microservices**

## 🛠️ Development

### Environment Variables

- `REDIS_URL` - Redis connection string (default: redis://localhost:6379)
- `PORT` - Service port (default: 3001/3002)
- `NODE_ENV` - Environment mode

### Branch Comparison

| Feature | client->server->client | client->server->server->client |
|---------|----------------------|-------------------------------|
| Latency | Lower | Higher |
| Server Control | Minimal | Full |
| Validation | Client-side | Server-side |
| State Management | None | Full |
| Complexity | Simple | Moderate |

## 📝 License

ISC License

## 🤝 Contributing

1. Choose the appropriate branch for your use case
2. Follow the existing code patterns
3. Test with both Docker and local development
4. Ensure Redis communication works correctly