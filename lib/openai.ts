/**
 * Where OpenAI-style requests go. Defaults to OpenAI; any server with the same API works,
 * e.g. Ollama (http://localhost:11434/v1) for expense parsing without a paid key.
 */
export function openAiBaseUrl(): string {
  const configured = process.env.OPENAI_BASE_URL?.trim();
  return (configured || "https://api.openai.com/v1").replace(/\/+$/, "");
}
