# Streaming Chat Setup Guide

This guide explains how to set up and run the real-time streaming chat feature.

## Prerequisites

1. **Ollama installed and running**
   - Download from: https://ollama.ai
   - Make sure Ollama is running: `ollama serve`
   - Pull a model: `ollama pull llama3` (or your preferred model)

2. **Node.js 16+ installed**

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

### Option 1: Run Both Servers Separately (Recommended)

**Terminal 1 - Backend Server:**
```bash
npm run server
```
This starts the Express backend on `http://localhost:3001`

**Terminal 2 - Frontend Dev Server:**
```bash
npm run dev
```
This starts Vite dev server on `http://localhost:5173`

### Option 2: Run Both Servers Together

```bash
npm run dev:all
```
This runs both servers concurrently (requires `concurrently` package).

## Configuration

### Backend Configuration

The backend server can be configured via environment variables:

- `PORT` - Backend server port (default: 3001)
- `API_TYPE` - API type: `ollama` or `lmstudio` (default: ollama)
- `OLLAMA_URL` - Ollama API URL (default: http://localhost:11434)
- `LM_STUDIO_URL` - LM Studio API URL (default: http://localhost:1234)
- `MODEL` - Model name to use (default: llama3)

**Ollama Example:**
```bash
PORT=3001 API_TYPE=ollama OLLAMA_URL=http://localhost:11434 MODEL=llama3 npm run server
```

**LM Studio Example:**
```bash
PORT=3001 API_TYPE=lmstudio LM_STUDIO_URL=http://localhost:1234 MODEL=your-model-name npm run server
```

### Frontend Configuration

The frontend uses Vite's proxy configuration to forward `/api/*` requests to the backend server during development.

## How It Works

1. **Backend (`server.js`)**:
   - Receives POST requests at `/api/chat/stream`
   - Forwards requests to Ollama with `stream: true`
   - Streams tokens back to frontend using Server-Sent Events (SSE)

2. **Frontend (`ChatBot.jsx`)**:
   - Creates empty assistant message immediately
   - Uses `ReadableStream` to read SSE chunks
   - Appends tokens as they arrive
   - Shows blinking cursor while streaming
   - Allows cancellation via AbortController

## Features

✅ Real-time token streaming  
✅ Instant response display  
✅ Cancel generation button  
✅ Blinking cursor indicator  
✅ Smooth auto-scrolling  
✅ Error handling  

## Troubleshooting

### Backend not connecting to Ollama
- Ensure Ollama is running: `ollama serve`
- Check Ollama URL in environment variables
- Verify model is pulled: `ollama list`

### CORS errors
- Backend includes CORS middleware
- Ensure backend is running before frontend

### Streaming not working
- Check browser console for errors
- Verify backend is receiving requests (check terminal)
- Ensure Ollama supports streaming (most models do)

## Alternative: LM Studio

The backend now supports LM Studio out of the box! To use LM Studio:

1. **Start LM Studio** and load a model
2. **Enable "Local Server"** in LM Studio settings (usually runs on port 1234)
3. **Set environment variable** when starting the backend:
   ```bash
   API_TYPE=lmstudio LM_STUDIO_URL=http://localhost:1234 MODEL=your-model-name npm run server
   ```

The backend automatically handles the OpenAI-compatible API format used by LM Studio.
