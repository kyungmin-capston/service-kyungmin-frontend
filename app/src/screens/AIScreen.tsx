import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ChevronDown,
  CircleHelp,
  MessageCircle,
  PawPrint,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { DEMO_PETS, getMockAiReply, SUGGESTED_QUESTIONS } from "@/services/aiMockService";
import type { ChatMessage, DemoPet } from "@/types/ai";
import { styles, chatPalette } from "@/styles/screens/AIScreen.styles";

const createMessage = (petId: number, role: ChatMessage["role"], content: string): ChatMessage => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  petId,
  role,
  content,
  createdAt: Date.now(),
});

/** Front-end-only chatbot prototype. Does not require Docker, PostgreSQL or an API key. */
export function AIScreen() {
  const [selectedPetId, setSelectedPetId] = useState(DEMO_PETS[0].id);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);
  const busyRef = useRef(false);
  const generationRef = useRef(0);
  const mountedRef = useRef(true);

  const pet = DEMO_PETS.find((item) => item.id === selectedPetId) ?? DEMO_PETS[0];

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      generationRef.current += 1;
    };
  }, []);

  const resetConversation = useCallback((petId: number) => {
    generationRef.current += 1; // Ignore a pending reply from the previous conversation.
    busyRef.current = false;
    setSelectedPetId(petId);
    setMessages([]);
    setDraft("");
    setLoading(false);
    setPickerOpen(false);
  }, []);

  const sendMessage = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    if (!text || busyRef.current) return;

    busyRef.current = true;
    const thisGeneration = ++generationRef.current;
    const thisPet: DemoPet = pet;
    setMessages((current) => [...current, createMessage(thisPet.id, "user", text)]);
    setDraft("");
    setLoading(true);
    Keyboard.dismiss();

    try {
      const reply = await getMockAiReply(thisPet, text);
      if (!mountedRef.current || generationRef.current !== thisGeneration) return;
      setMessages((current) => [...current, createMessage(thisPet.id, "assistant", reply)]);
    } catch {
      if (!mountedRef.current || generationRef.current !== thisGeneration) return;
      setMessages((current) => [
        ...current,
        createMessage(thisPet.id, "assistant", "데모 답변을 표시하지 못했어요. 다시 시도해 주세요."),
      ]);
    } finally {
      if (mountedRef.current && generationRef.current === thisGeneration) {
        busyRef.current = false;
        setLoading(false);
      }
    }
  }, [pet]);

  const hasMessages = messages.length > 0;

  return (
    <View style={styles.container}>
      <View id="ai-screen-header">
        <View id="ai-screen-brand-icon">
          <PawPrint size={23} color={chatPalette.white} />
        </View>
        <View id="ai-screen-header-title-wrap">
          <Text id="ai-screen-header-title">AI 건강 도우미</Text>
          <Text id="ai-screen-header-subtitle">반려동물과 함께하는 건강한 일상</Text>
        </View>
        <View id="ai-screen-demo-badge"><Text id="ai-screen-demo-badge-text">DEMO</Text></View>
      </View>

      <View style={styles.petArea}>
        <Text style={styles.sectionEyebrow}>대화할 반려동물</Text>
        <TouchableOpacity
          style={styles.petCard}
          onPress={() => setPickerOpen((current) => !current)}
          accessibilityRole="button"
          accessibilityLabel="대화할 반려동물 선택"
        >
          <View style={styles.petAvatar}><Text style={styles.petAvatarText}>{pet.emoji}</Text></View>
          <View style={styles.petDescription}>
            <Text style={styles.petName}>{pet.name}</Text>
            <Text style={styles.petSubtext}>{pet.name}의 건강 이야기를 나눠보세요</Text>
          </View>
          <ChevronDown size={19} color={chatPalette.muted} />
        </TouchableOpacity>
        {pickerOpen && (
          <View style={styles.picker}>
            {DEMO_PETS.map((candidate) => (
              <TouchableOpacity
                key={candidate.id}
                onPress={() => resetConversation(candidate.id)}
                style={[styles.pickerItem, candidate.id === pet.id && styles.pickerItemActive]}
                accessibilityRole="button"
              >
                <Text style={styles.pickerEmoji}>{candidate.emoji}</Text>
                <View style={styles.pickerTextWrap}>
                  <Text style={styles.pickerName}>{candidate.name}</Text>
                  <Text style={styles.pickerDetail}>{candidate.detail}</Text>
                </View>
                {candidate.id === pet.id && <Text style={styles.selectedIndicator}>선택됨</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.demoNotice}>
        <CircleHelp size={14} color={chatPalette.noticeText} />
        <Text style={styles.demoNoticeText}>현재 시연용 화면입니다. 실제 DB 및 AI와 연결되지 않았습니다.</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.chatScroll}
        contentContainerStyle={styles.chatContent}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        <View style={styles.welcomeRow}>
          <View style={styles.botAvatar}><Sparkles size={17} color={chatPalette.green} /></View>
          <View style={styles.welcomeCard}>
            <Text style={styles.welcomeTitle}>안녕하세요! {pet.name} 보호자님 🐾</Text>
            <Text style={styles.welcomeDescription}>
              산책 기록과 음식 안전 등 {pet.name}에 대해 궁금한 점을 편하게 물어보세요.
            </Text>
          </View>
        </View>

        {!hasMessages && (
          <View style={styles.suggestionsArea}>
            <Text style={styles.suggestionHeading}>이런 질문을 해보세요</Text>
            <View style={styles.suggestionsWrap}>
              {SUGGESTED_QUESTIONS.map((question) => (
                <TouchableOpacity
                  key={question}
                  disabled={loading}
                  style={styles.suggestionChip}
                  onPress={() => { void sendMessage(question); }}
                >
                  <Text style={styles.suggestionText}>{question}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {messages.map((message) => (
          <View
            key={message.id}
            style={[styles.messageRow, message.role === "user" && styles.messageRowUser]}
          >
            {message.role === "assistant" && (
              <View style={styles.botAvatarSmall}><Sparkles size={14} color={chatPalette.green} /></View>
            )}
            <View style={[styles.bubble, message.role === "user" ? styles.userBubble : styles.assistantBubble]}>
              <Text style={[styles.bubbleText, message.role === "user" && styles.userBubbleText]}>
                {message.content}
              </Text>
            </View>
          </View>
        ))}

        {loading && (
          <View style={styles.messageRow}>
            <View style={styles.botAvatarSmall}><Sparkles size={14} color={chatPalette.green} /></View>
            <View style={styles.loadingBubble}>
              <ActivityIndicator size="small" color={chatPalette.green} />
              <Text style={styles.loadingText}>데모 답변을 준비하고 있어요...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.composerArea}>
        <TouchableOpacity
          style={styles.newChatButton}
          onPress={() => resetConversation(pet.id)}
          accessibilityRole="button"
          accessibilityLabel="새 대화"
        >
          <Plus size={17} color={chatPalette.green} />
          <Text style={styles.newChatButtonText}>새 대화</Text>
        </TouchableOpacity>
        <View style={styles.inputRow}>
          <View style={styles.inputWrap}>
            <MessageCircle size={17} color={chatPalette.muted} />
            <TextInput
              style={styles.input}
              placeholder={`${pet.name}에 대해 질문해 주세요...`}
              placeholderTextColor={chatPalette.placeholder}
              multiline
              maxLength={500}
              value={draft}
              onChangeText={setDraft}
              editable={!loading}
              accessibilityLabel="챗봇 메시지 입력"
            />
          </View>
          <TouchableOpacity
            style={[styles.sendButton, (!draft.trim() || loading) && styles.sendButtonDisabled]}
            onPress={() => { void sendMessage(draft); }}
            disabled={!draft.trim() || loading}
            accessibilityRole="button"
            accessibilityLabel="메시지 전송"
          >
            <Send size={20} color={chatPalette.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.disclaimerRow}>
          <ShieldCheck size={12} color={chatPalette.muted} />
          <Text style={styles.disclaimerText}>AI 답변은 참고용이며 수의사의 진료를 대신하지 않습니다.</Text>
        </View>
      </View>
    </View>
  );
}
