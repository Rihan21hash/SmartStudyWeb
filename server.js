import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configuration
const API_TYPE = process.env.API_TYPE || 'ollama'; // 'ollama' or 'lmstudio'
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://localhost:1234';
const MODEL = process.env.MODEL || 'llama3';

// Streaming endpoint for chat
app.post('/api/chat/stream', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  try {
    let apiResponse;
    
    if (API_TYPE === 'lmstudio') {
      // LM Studio OpenAI-compatible API
      apiResponse = await fetch(`${LM_STUDIO_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [{ role: 'user', content: prompt }],
          stream: true,
        }),
      });
    } else {
      // Ollama API (default)
      apiResponse = await fetch(`${OLLAMA_URL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL,
          prompt: prompt,
          stream: true,
        }),
      });
    }

    if (!apiResponse.ok) {
      throw new Error(`API error: ${apiResponse.status} ${apiResponse.statusText}`);
    }

    // Check if response is streaming
    const reader = apiResponse.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    // Stream chunks to client
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        // Send end marker
        res.write('data: [DONE]\n\n');
        res.end();
        break;
      }

      // Decode chunk and add to buffer
      buffer += decoder.decode(value, { stream: true });

      // Process complete lines
      const lines = buffer.split('\n');
      buffer = lines.pop() || ''; // Keep incomplete line in buffer

      for (const line of lines) {
        if (!line.trim()) continue;

        try {
          // Handle SSE format (LM Studio) or plain JSON (Ollama)
          const jsonLine = line.startsWith('data: ') ? line.slice(6) : line;
          
          if (jsonLine === '[DONE]') {
            res.write('data: [DONE]\n\n');
            res.end();
            return;
          }

          const json = JSON.parse(jsonLine);
          
          if (API_TYPE === 'lmstudio') {
            // LM Studio format: { choices: [{ delta: { content: "..." } }] }
            const content = json.choices?.[0]?.delta?.content;
            if (content) {
              res.write(`data: ${JSON.stringify({ token: content })}\n\n`);
              if (typeof res.flush === 'function') res.flush();
            }
            // Check if finished
            if (json.choices?.[0]?.finish_reason) {
              res.write('data: [DONE]\n\n');
              if (typeof res.flush === 'function') res.flush();
              res.end();
              return;
            }
          } else {
            // Ollama format: { response: "...", done: boolean }
            if (json.response) {
              res.write(`data: ${JSON.stringify({ token: json.response })}\n\n`);
              if (typeof res.flush === 'function') res.flush();
            }
            // Check if this is the final chunk
            if (json.done) {
              res.write('data: [DONE]\n\n');
              if (typeof res.flush === 'function') res.flush();
              res.end();
              return;
            }
          }
        } catch (e) {
          // Skip invalid JSON lines (might be partial chunks or SSE formatting)
          continue;
        }
      }
    }
  } catch (error) {
    console.error('Streaming error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 Streaming endpoint: POST http://localhost:${PORT}/api/chat/stream`);
  console.log(`🔧 API Type: ${API_TYPE}`);
  if (API_TYPE === 'lmstudio') {
    console.log(`🤖 LM Studio URL: ${LM_STUDIO_URL}`);
  } else {
    console.log(`🤖 Ollama URL: ${OLLAMA_URL}`);
  }
  console.log(`🧠 Model: ${MODEL}`);
});
