import type { Term } from "./types";

// Starter glossary. These are general definitions, not sample content.
export const glossary: Term[] = [
  { slug: "ai-agent", term: "AI agent", definition: "Software that uses an AI model to carry out a task in several steps, such as reading an email, looking up an order and drafting a reply. It acts, where a chatbot only answers." },
  { slug: "ai-model", term: "AI model", definition: "The trained system behind an AI product. The model is the engine. The app you type into is the car built around it." },
  { slug: "api", term: "API", definition: "A way for one piece of software to use another. Businesses use an AI company's API to put a model inside their own tools, and pay by usage." },
  { slug: "chatbot", term: "Chatbot", definition: "An app you talk to in plain language. It answers questions and writes text, but it does not take actions for you unless it is connected to other tools." },
  { slug: "context-window", term: "Context window", definition: "How much text a model can keep in mind at once, counted in tokens. A bigger window lets it work with longer documents in one go." },
  { slug: "fine-tuning", term: "Fine-tuning", definition: "Extra training that adjusts a model for one job or one style. It costs more than writing better instructions and is needed less often than vendors suggest." },
  { slug: "hallucination", term: "Hallucination", definition: "When a model states something false as if it were true. It happens because models predict likely text. They do not look facts up unless they are given sources." },
  { slug: "large-language-model", term: "Large language model", definition: "An AI model trained on a huge amount of text so it can read and write language. Often shortened to LLM." },
  { slug: "multimodal", term: "Multimodal", definition: "Able to work with more than text. A multimodal model can also read images, audio or video, depending on the product." },
  { slug: "open-weights", term: "Open weights", definition: "A model whose trained files are published, so anyone can run it on their own computers. It is not always the same as open source." },
  { slug: "phishing", term: "Phishing", definition: "A message that pretends to come from someone you trust in order to steal a password, a payment or personal details." },
  { slug: "prompt", term: "Prompt", definition: "The instructions you give a model. Clear prompts with examples and context get better results than short ones." },
  { slug: "rate-limit", term: "Rate limit", definition: "A cap on how much you can use a service in a set time. Hitting it means waiting or paying for a higher plan." },
  { slug: "retrieval", term: "Retrieval", definition: "Giving a model the right documents at the moment it answers, so it works from your information and not from memory. Often called RAG." },
  { slug: "token", term: "Token", definition: "The unit models read and write in, roughly three quarters of a word in English. Usage prices are quoted per million tokens." },
  { slug: "two-factor-authentication", term: "Two-factor authentication", definition: "A second check when you sign in, such as a code from an app. It stops most account takeovers even when a password leaks." },
];
