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