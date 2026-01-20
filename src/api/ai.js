// Legacy function for backward compatibility
export async function askAI(prompt) {
  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3",
        prompt: prompt,
        stream: false,
      }),
    });

    const data = await res.json();
    console.log("Ollama response:", data);

    return data.response || "AI Error: No response from model.";
  } catch (err) {
    console.error("Ollama error:", err);
    return "AI Error: Local AI server not reachable.";
  }
}

// Streaming function for real-time responses
export async function askAIStream(prompt, onToken, onError, abortController) {
  try {
    const res = await fetch("/api/chat/stream", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
      signal: abortController?.signal,
    });

    if (!res.ok) {
      throw new Error(`Server error: ${res.status} ${res.statusText}`);
    }

    // Read stream using ReadableStream
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      // Decode chunk and add to buffer
      buffer += decoder.decode(value, { stream: true });

      // Process complete lines (SSE format: "data: {...}\n\n")
      const lines = buffer.split("\n\n");
      buffer = lines.pop() || ""; // Keep incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6); // Remove "data: " prefix

          if (data === "[DONE]") {
            return; // Stream finished
          }

          try {
            const parsed = JSON.parse(data);
            if (parsed.token) {
              onToken(parsed.token);
            } else if (parsed.error) {
              onError(new Error(parsed.error));
              return;
            }
          } catch (e) {
            // Skip invalid JSON
            continue;
          }
        }
      }
    }
  } catch (err) {
    if (err.name === "AbortError") {
      console.log("Stream aborted by user");
      return;
    }
    console.error("Streaming error:", err);
    onError(err);
  }
}
