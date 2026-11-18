/** Demo-only chat types. Replace the mock adapter when the chat API contract is ready. */
export interface DemoPet {
  id: number;
  name: string;
  emoji: string;
  imageUrl?: string | null;
  detail: string;
}

export interface ChatMessage {
  id: string;
  petId: number;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}
