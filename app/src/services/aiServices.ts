import client from "./api/client";
import { getCurrentUserId } from "@/utils/authStorage";

export async function createAiSession(petId: number): Promise<number> { 
    const res = await client.post("/api/ai/chat/sessions", {
        userId: getCurrentUserId(),
        petId,
    }); 
    return res.data.id;
}

export async function sendAiMessage(sessionId: number, message: string): Promise<string> {
    const res = await client.post(`/api/ai/chat/sessions/${sessionId}/messages`, {
        userId: getCurrentUserId(),
        content: message,
    });
    return res.data.assistantMessage.content;
}