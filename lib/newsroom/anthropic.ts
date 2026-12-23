import Anthropic from "@anthropic-ai/sdk";
import type { Reply, Send } from "./model";

// Sends one request to the model provider. The key comes from the
// environment and is never logged.

export function apiKey(): string | null {
  return process.env.ANTHROPIC_API_KEY || null;
}

export function anthropicSend(key: string): Send {
  const client = new Anthropic({ apiKey: key, timeout: 150_000, maxRetries: 1 });
  return async (call): Promise<Reply> => {
    const response = await client.messages.create({
      model: call.model,
      max_tokens: call.maxTokens,
      system: call.system,
      messages: [{ role: "user", content: call.user }],
      output_config: { effort: call.effort, format: { type: "json_schema", schema: call.schema } },
    });
    const usage = {
      inputTokens: response.usage.input_tokens + (response.usage.cache_creation_input_tokens ?? 0) + (response.usage.cache_read_input_tokens ?? 0),
      outputTokens: response.usage.output_tokens,
    };
    const stop = response.stop_reason ?? "unknown";
    let data: unknown = null;
    if (stop === "end_turn") {
      // The answer is the last text block.
      const text = response.content.filter((block) => block.type === "text").at(-1);
      try {
        data = text ? JSON.parse(text.text) : null;
      } catch {
        data = null;
      }
    }
    return { data, usage, stop };
  };
}
