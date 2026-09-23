import type { DemoPet } from "@/types/ai";

/** Sample pets: these are NOT taken from PostgreSQL. */
export const DEMO_PETS: DemoPet[] = [
  { id: 1, name: "초코", emoji: "🐶", detail: "데모 반려동물 1" },
  { id: 2, name: "보리", emoji: "🐕", detail: "데모 반려동물 2" },
];

export const SUGGESTED_QUESTIONS = [
  "이번 주 운동량 어때?",
  "치즈 줘도 돼?",
  "최근 산책 기록 알려줘",
] as const;

/**
 * This is a scripted UI prototype, not a model or a health assessment.
 * A real implementation should call the agreed backend Chat API here instead.
 */
export async function getMockAiReply(pet: DemoPet, question: string): Promise<string> {
  // Mimic a short network wait so the loading indicator is visible.
  await new Promise<void>((resolve) => setTimeout(resolve, 650));

  const q = question.toLowerCase().replace(/\s/g, "");
  if (/(치즈|우유|간식|음식|먹어|줘도돼|먹여)/.test(q)) {
    return `${pet.name}의 알레르기 정보와 음식 안전 목록을 아직 조회할 수 없어요. 실제 API가 연결되면 등록된 알레르기와 금지 목록을 확인해 안내할게요. 정보가 확인되기 전에는 급여 가능하다고 단정하지 않겠습니다.`;
  }
  if (/(산책|운동|걸었|얼마나|거리)/.test(q)) {
    return `시연용 예시로는 이번 주 3회, 총 8.2km 산책한 것으로 표시할 수 있어요. 이 수치는 실제 ${pet.name}의 DB 기록이 아니며, 추후 산책 통계 API와 연결되면 실제 값으로 바뀝니다.`;
  }
  if (/(몸무게|체중|몇kg|몇키로)/.test(q)) {
    return `${pet.name}의 실제 몸무게는 현재 조회되지 않아요. 반려동물 프로필 API를 연결하면 저장된 체중을 기준으로 알려드릴 수 있어요.`;
  }
  if (/(아파|구토|호흡|응급|약|진단)/.test(q)) {
    return `이 화면은 시연용이라 건강 상태를 판단할 수 없어요. 심한 증상이나 응급 상황이 의심되면 바로 동물병원에 문의해 주세요.`;
  }
  return `안녕하세요! ${pet.name}에 대한 산책 기록이나 음식 안전 정보를 물어보실 수 있어요. 지금은 화면 데모여서 실제 DB·LLM 답변은 제공하지 않습니다.`;
}
