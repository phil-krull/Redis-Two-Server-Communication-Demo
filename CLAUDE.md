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

```bash
# Install dependencies
npm install

# Start Redis server (required)
redis-server

# Terminal 1 - Service One (Counter Control)
npm run start:service1

# Terminal 2 - Service Two (Counter Display)  
npm run start:service2
```

## Testing the Implementation

1. Start Redis server
2. Run both services in separate terminals
3. Open http://localhost:3001 (Service One - has increment button)
4. Open http://localhost:3002 (Service Two - displays counter)
5. Click increment button in Service One
6. Verify counter updates appear in Service Two with animation

## Architecture Details

- **Redis Adapter**: Enables Socket.IO communication between separate server instances
- **Event Flow**: Service One emits `counter_broadcasted` → Redis → Service Two receives and emits `display_counter` to client
- **Real-time Updates**: Counter changes are instantly visible across both services
- **Error Handling**: Connection status indicators on both clients