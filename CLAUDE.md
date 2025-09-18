# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a test project for Socket.IO connections between 2 servers using Redis as a message broker. The project demonstrates real-time communication patterns between multiple server instances.

## Architecture

The project consists of two identical services:

**serviceOne/** - First server instance with Socket.IO server and HTML client
**serviceTwo/** - Second server instance with Socket.IO server and HTML client

Each service contains:
- `server/app.js` - Socket.IO server implementation
- `client/index.html` - Basic HTML client for testing connections

## Functionality

**Service One (Port 3001)**
- Displays current counter value
- Has increment button that increases counter and broadcasts to Service Two
- Blue-themed UI for counter control

**Service Two (Port 3002)**  
- Listens for counter updates from Service One via Redis
- Displays received counter value with pulse animation
- Green-themed UI for counter display

## Development Commands

### Local Development (requires Redis installed locally)

```bash
# Install dependencies
npm install

# Start Redis server (required)
redis-server

# Terminal 1 - Service One (Counter Control)
npm run dev:service1

# Terminal 2 - Service Two (Counter Display)
npm run dev:service2
```

### Docker Development (recommended)

```bash
# Build and start all services (Redis + both Node.js services)
npm run docker:up

# Run in detached mode (background)
npm run docker:up:detached

# View logs
npm run docker:logs

# Stop all services
npm run docker:down

# Restart services
npm run docker:restart

# Clean up everything (containers, volumes, images)
npm run docker:clean
```

## Testing the Implementation

### With Docker (recommended)
1. Run `npm run docker:up` to start all services
2. Open http://localhost:3001 (Service One - has increment button)
3. Open http://localhost:3002 (Service Two - displays counter)
4. Click increment button in Service One
5. Verify counter updates appear in Service Two with animation
6. Check logs with `npm run docker:logs` to see server-to-server communication

### Local Development
1. Start Redis server with `redis-server`
2. Run both services: `npm run dev:service1` and `npm run dev:service2`
3. Open http://localhost:3001 (Service One - has increment button)
4. Open http://localhost:3002 (Service Two - displays counter)
5. Click increment button in Service One
6. Verify counter updates appear in Service Two with animation

## Architecture Details

- **Redis Adapter**: Enables Socket.IO communication between separate server instances
- **Event Flow**: Service One emits `counter_broadcasted` → Redis → Service Two receives and emits `display_counter` to client
- **Real-time Updates**: Counter changes are instantly visible across both services
- **Error Handling**: Connection status indicators on both clients