import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ChevronDown,
  History,
  MessageCircle,
  PawPrint,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";

import { SUGGESTED_QUESTIONS } from "@/services/aiMockService";
import { 
  createAiSession, 
  sendAiMessage, 
  getAiSessions,
  getAiMessages,
  deleteAiSession,
  getUserPets, 
  type PetDTO,
  type AiSessionDTO,
  type AiMessageDTO,
} from "@/services";
import { getCurrentUserId }  from "@/utils/authStorage";
import type { ChatMessage, DemoPet } from "@/types/ai";
import { chatPalette } from "@/styles";
import { classStyle } from "@/styles/classNames";
import { toImageDisplayUrl } from "@/utils/imageUrl";

const toDemoPet = (p: PetDTO): DemoPet => ({
  id: p.id,
  name: p.petName,
  emoji: "🐶",
  imageUrl: toImageDisplayUrl(p.petImage),
  detail: p.petBreed || "",
});

const createMessage = (petId: number, role: ChatMessage["role"], content: string): ChatMessage => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  petId,
  role,
  content,
  createdAt: Date.now(),
});

const toChatMessages = (list: AiMessageDTO[], petId: number): ChatMessage[] =>
  list
    .map((m) => ({
      id: String(m.id),
      petId,
      role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
      content: m.content,
      createdAt: new Date(m.createdAt).getTime(),
    }))
    .sort((a, b) => a.createdAt - b.createdAt);

const formatSessionDate = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Front-end-only chatbot prototype. Does not require Docker, PostgreSQL or an API key. */
export function AIScreen() {
  const [pets, setPets] = useState<DemoPet[]>([]);
  const [petsLoading, setPetsLoading] = useState(true);
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sessions, setSessions] = useState<AiSessionDTO[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);
  const busyRef = useRef(false);
  const generationRef = useRef(0);
  const mountedRef = useRef(true);
  const sessionRef = useRef<number | null>(null);

  const pet = pets.find((item) => item.id === selectedPetId) ?? null;

  const renderPetAvatar = (item: DemoPet, picker = false) => (
    <View
      style={classStyle(
        picker ? "ai-screen__picker-avatar" : "ai-screen__pet-avatar",
      )}
    >
      {item.imageUrl ? (
        <Image
          source={{ uri: item.imageUrl }}
          style={classStyle("ai-screen__pet-avatar-image")}
          resizeMode="cover"
          accessibilityLabel={`${item.name} 프로필 사진`}
        />
      ) : (
        <Text style={classStyle(picker ? "ai-screen__picker-emoji" : "ai-screen__pet-avatar-text")}>
          {item.emoji}
        </Text>
      )}
    </View>
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      generationRef.current += 1;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadPets = async () => {
      try {
        const userId = getCurrentUserId();
        if (!userId) return;
        const res = await getUserPets(userId);
        if (cancelled) return;
        const list = res.data.map(toDemoPet);
        setPets(list);
        setSelectedPetId((current) => current ?? list[0]?.id ?? null);
      } catch (error) {
        console.error("Failed to load pets:", error);
      } finally {
        if (!cancelled) setPetsLoading(false);
      }      
    };
    void loadPets();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetConversation = useCallback((petId: number) => {
    generationRef.current += 1; // Ignore a pending reply from the previous conversation.
    sessionRef.current = null;
    setActiveSessionId(null);
    setHistoryOpen(false);
    busyRef.current = false;
    setSelectedPetId(petId);
    setMessages([]);
    setDraft("");
    setLoading(false);
    setPickerOpen(false);
  }, []);

  const refreshSessions = useCallback(async (petId: number): Promise<AiSessionDTO[]> => {
    const userId = getCurrentUserId();
    if (!userId) return [];
    try {
      const res = await getAiSessions(userId);
      const list = res.data
        .filter((session) => session.petId === petId)
        .sort(
          (a, b) =>
            new Date(b.updatedAt ?? b.createdAt).getTime() -
            new Date(a.updatedAt ?? a.createdAt).getTime(),
        );
      if (mountedRef.current) setSessions(list);
      return list;
    } catch (error) {
      console.error("Failed to load chat sessions:", error);
      return [];
    }
  }, []);

  const openSession = useCallback(async (session: AiSessionDTO) => {
    const generation = ++generationRef.current;
    busyRef.current = false;
    setLoading(false);
    setHistoryOpen(false);
    try {
      const res = await getAiMessages(session.id);
      if (!mountedRef.current || generationRef.current !== generation) return;
      sessionRef.current = session.id;
      setActiveSessionId(session.id);
      setMessages(toChatMessages(res.data, session.petId));
    } catch (error) {
      console.error("Failed to load chat messages:", error);
    }
  }, []);

  const handleDeleteSession = useCallback(async (session: AiSessionDTO) => {
    const userId = getCurrentUserId();
    if (!userId) {
      console.error("Cannot delete chat session without a user ID.");
      return;
    }

    try {
      await deleteAiSession(session.id, userId);
      setSessions((current) => current.filter((item) => item.id !== session.id));
      if (sessionRef.current === session.id) {
        generationRef.current += 1;
        sessionRef.current = null;
        busyRef.current = false;
        setActiveSessionId(null);
        setMessages([]);
        setDraft("");
        setLoading(false);
      }
    } catch (error) {
      console.error("Failed to delete chat session:", error);
    }
  }, []);

  useEffect(() => {
    if (selectedPetId === null) return;
    let cancelled = false;
    void (async () => {
      const list = await refreshSessions(selectedPetId);
      if (cancelled || list.length === 0) return;
      await openSession(list[0]);
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedPetId, refreshSessions, openSession]);

  const sendMessage = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    if (!text || busyRef.current || !pet) return;

    busyRef.current = true;
    const thisGeneration = ++generationRef.current;
    const thisPet: DemoPet = pet;
    setMessages((current) => [...current, createMessage(thisPet.id, "user", text)]);
    setDraft("");
    setLoading(true);
    Keyboard.dismiss();

    try {
      let sessionId = sessionRef.current;
      if (sessionId === null) {
        sessionId = await createAiSession(thisPet.id);
        if (!mountedRef.current || generationRef.current !== thisGeneration) return;
        sessionRef.current = sessionId;
        setActiveSessionId(sessionId);
      }
      const reply = await sendAiMessage(sessionId, text);
      if (!mountedRef.current || generationRef.current !== thisGeneration) return;
      setMessages((current) => [...current, createMessage(thisPet.id, "assistant", reply)]);
      void refreshSessions(thisPet.id);
    } catch {
      if (!mountedRef.current || generationRef.current !== thisGeneration) return;
      setMessages((current) => [
        ...current,
        createMessage(thisPet.id, "assistant", "답변을 가져오지 못했어요. 잠시 후 다시 시도해 주세요."),
      ]);
    } finally {
      if (mountedRef.current && generationRef.current === thisGeneration) {
        busyRef.current = false;
        setLoading(false);
      }
    }
  }, [pet, refreshSessions]);

  if (petsLoading) {
    return (
      <View style={classStyle("ai-screen__container")}>
        <Text style={classStyle("ai-screen__welcome-description")}>반려동물 정보를 불러오는 중...</Text>
      </View>
    );
  }

  if (!pet) {
    return (
      <View style={classStyle("ai-screen__container")}>
        <Text style={classStyle("ai-screen__welcome-title")}>등록된 반려동물이 없어요. 먼저 반려동물을 등록해 주세요.</Text>
        <Text style={classStyle("ai-screen__welcome-description")}>
          반려동물을 등록한 후 AI 건강 도우미를 이용할 수 있어요.
        </Text>
      </View>
    );
  }

  const hasMessages = messages.length > 0;

  return (
    <View style={classStyle("ai-screen__container")}>
      <View style={classStyle("ai-screen-header")}>
        <View style={classStyle("ai-screen-brand-icon")}>
          <PawPrint size={23} color={chatPalette.white} />
        </View>
        <View style={classStyle("ai-screen-header-title-wrap")}>
          <Text style={classStyle("ai-screen-header-title")}>AI 건강 도우미</Text>
          <Text style={classStyle("ai-screen-header-subtitle")}>반려동물과 함께하는 건강한 일상</Text>
        </View>
        <TouchableOpacity
          style={classStyle("ai-screen__new-chat-button")}
          onPress={() => { setHistoryOpen((current) => !current); setPickerOpen(false); }}
          accessibilityRole="button"
          accessibilityLabel="대화 목록"
        >
          <History size={17} color={chatPalette.green} />
          <Text style={classStyle("ai-screen__new-chat-button-text")}>대화 목록</Text>
        </TouchableOpacity>
      </View>

      <View style={classStyle("ai-screen__pet-area")}>
        <Text style={classStyle("ai-screen__section-eyebrow")}>대화할 반려동물</Text>
        <TouchableOpacity
          style={classStyle("ai-screen__pet-card")}
          onPress={() => { setPickerOpen((current) => !current); setHistoryOpen(false); }}
          accessibilityRole="button"
          accessibilityLabel="대화할 반려동물 선택"
        >
          {renderPetAvatar(pet)}
          <View style={classStyle("ai-screen__pet-description")}>
            <Text style={classStyle("ai-screen__pet-name")}>{pet.name}</Text>
            <Text style={classStyle("ai-screen__pet-subtext")}>{pet.name}의 건강 이야기를 나눠보세요</Text>
          </View>
          <ChevronDown size={19} color={chatPalette.muted} />
        </TouchableOpacity>
        {pickerOpen && (
          <View style={classStyle("ai-screen__picker")}>
            {pets.map((candidate) => (
              <TouchableOpacity
                key={candidate.id}
                onPress={() => resetConversation(candidate.id)}
                style={classStyle(
                  "ai-screen__picker-item",
                  candidate.id === pet.id && "ai-screen__picker-item-active",
                )}
                accessibilityRole="button"
              >
                {renderPetAvatar(candidate, true)}
                <View style={classStyle("ai-screen__picker-text-wrap")}>
                  <Text style={classStyle("ai-screen__picker-name")}>{candidate.name}</Text>
                  <Text style={classStyle("ai-screen__picker-detail")}>{candidate.detail}</Text>
                </View>
                {candidate.id === pet.id && <Text style={classStyle("ai-screen__selected-indicator")}>선택됨</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}
        {historyOpen && (
          <View style={classStyle("ai-screen__picker")}>
            {sessions.length === 0 ? (
              <Text style={classStyle("ai-screen__picker-detail")}>저장된 대화가 없어요.</Text>
            ) : (
              sessions.map((session) => (
                <View
                  key={session.id}
                  style={classStyle(
                    "ai-screen__picker-item",
                    session.id === activeSessionId && "ai-screen__picker-item-active",
                  )}
                >
                  <TouchableOpacity
                    style={classStyle("ai-screen__picker-text-wrap")}
                    onPress={() => void openSession(session)}
                    accessibilityRole="button"
                    accessibilityLabel={`${session.title || "새 대화"} 대화 열기`}
                  >
                    <Text style={classStyle("ai-screen__picker-name")}>{session.title || "새 대화"}</Text>
                    <Text style={classStyle("ai-screen__picker-detail")}>
                      {formatSessionDate(session.updatedAt ?? session.createdAt)}
                    </Text>
                  </TouchableOpacity>
                  {session.id === activeSessionId && (
                    <Text style={classStyle("ai-screen__selected-indicator")}>보는 중</Text>
                  )}
                  <TouchableOpacity
                    onPress={() => void handleDeleteSession(session)}
                    accessibilityRole="button"
                    accessibilityLabel={`${session.title || "새 대화"} 삭제`}
                  >
                    <Trash2 size={18} color={chatPalette.muted} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        style={classStyle("ai-screen__chat-scroll")}
        contentContainerStyle={classStyle("ai-screen__chat-content")}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        <View style={classStyle("ai-screen__welcome-row")}>
          <View style={classStyle("ai-screen__bot-avatar")}><Sparkles size={17} color={chatPalette.green} /></View>
          <View style={classStyle("ai-screen__welcome-card")}>
            <Text style={classStyle("ai-screen__welcome-title")}>안녕하세요! {pet.name} 보호자님 🐾</Text>
            <Text style={classStyle("ai-screen__welcome-description")}>
              산책 기록과 음식 안전 등 {pet.name}에 대해 궁금한 점을 편하게 물어보세요.
            </Text>
          </View>
        </View>

        {!hasMessages && (
          <View style={classStyle("ai-screen__suggestions-area")}>
            <Text style={classStyle("ai-screen__suggestion-heading")}>이런 질문을 해보세요</Text>
            <View style={classStyle("ai-screen__suggestions-wrap")}>
              {SUGGESTED_QUESTIONS.map((question) => (
                <TouchableOpacity
                  key={question}
                  disabled={loading}
                  style={classStyle("ai-screen__suggestion-chip")}
                  onPress={() => { void sendMessage(question); }}
                >
                  <Text style={classStyle("ai-screen__suggestion-text")}>{question}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {messages.map((message) => (
          <View
            key={message.id}
            style={classStyle(
              "ai-screen__message-row",
              message.role === "user" && "ai-screen__message-row-user",
            )}
          >
            {message.role === "assistant" && (
              <View style={classStyle("ai-screen__bot-avatar-small")}><Sparkles size={14} color={chatPalette.green} /></View>
            )}
            <View style={classStyle(
              "ai-screen__bubble",
              message.role === "user" ? "ai-screen__user-bubble" : "ai-screen__assistant-bubble",
            )}>
              <Text style={classStyle(
                "ai-screen__bubble-text",
                message.role === "user" && "ai-screen__user-bubble-text",
              )}>
                {message.content}
              </Text>
            </View>
          </View>
        ))}

        {loading && (
          <View style={classStyle("ai-screen__message-row")}>
            <View style={classStyle("ai-screen__bot-avatar-small")}><Sparkles size={14} color={chatPalette.green} /></View>
            <View style={classStyle("ai-screen__loading-bubble")}>
              <ActivityIndicator size="small" color={chatPalette.green} />
              <Text style={classStyle("ai-screen__loading-text")}>답변을 준비하고 있어요...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={classStyle("ai-screen__composer-area")}>
        <TouchableOpacity
          style={classStyle("ai-screen__new-chat-button")}
          onPress={() => resetConversation(pet.id)}
          accessibilityRole="button"
          accessibilityLabel="새 대화"
        >
          <Plus size={17} color={chatPalette.green} />
          <Text style={classStyle("ai-screen__new-chat-button-text")}>새 대화</Text>
        </TouchableOpacity>
        <View style={classStyle("ai-screen__input-row")}>
          <View style={classStyle("ai-screen__input-wrap")}>
            <MessageCircle size={17} color={chatPalette.muted} />
            <TextInput
              style={classStyle("ai-screen__input")}
              placeholder={`${pet.name}에 대해 질문해 주세요...`}
              placeholderTextColor={chatPalette.placeholder}
              multiline
              maxLength={500}
              value={draft}
              onChangeText={setDraft}
              editable={!loading}
              accessibilityLabel="챗봇 메시지 입력"
              onKeyPress={(e) => {
                const ne = e.nativeEvent as any;
                if (ne.key === "Enter" && !ne.shiftKey && !ne.isComposing) {
                  e.preventDefault();
                  void sendMessage(draft);  
                }
              }}  
            />
          </View>
          <TouchableOpacity
            style={classStyle(
              "ai-screen__send-button",
              (!draft.trim() || loading) && "ai-screen__send-button-disabled",
            )}
            onPress={() => { void sendMessage(draft); }}
            disabled={!draft.trim() || loading}
            accessibilityRole="button"
            accessibilityLabel="메시지 전송"
          >
            <Send size={20} color={chatPalette.white} />
          </TouchableOpacity>
        </View>
        <View style={classStyle("ai-screen__disclaimer-row")}>
          <ShieldCheck size={12} color={chatPalette.muted} />
          <Text style={classStyle("ai-screen__disclaimer-text")}>AI 답변은 참고용이며 수의사의 진료를 대신하지 않습니다.</Text>
        </View>
      </View>
    </View>
  );
}
