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

export interface AiSessionDTO {
    id: number;
    petId: number;
    title: string;
    createdAt: string;
    updatedAt: string | null;
}

export interface AiMessageDTO {
    id: number;
    role: string;
    content: string;
    createdAt: string;
}

export const getAiSessions = (userId: number) =>
    client.get<AiSessionDTO[]>("/api/ai/chat/sessions", { params: { userId } });

export const getAiMessages = (sessionId: number) =>
    client.get<AiMessageDTO[]>(`/api/ai/chat/sessions/${sessionId}/messages`, { 
        params: { userId: getCurrentUserId() },
    });

export const deleteAiSession = (sessionId: number, userId: number) =>
    client.delete<void>(`/api/ai/chat/sessions/${sessionId}`, {
        params: { userId },
    });