import { WalkSession, CreateWalkData, WalkStats, MonthlyWalkData, DailyWalkSummary } from "@/types";
import { API_CONFIG, API_ENDPOINTS } from "./config";

// Mock 모드 설정 (실제 API 준비되면 false로 변경)
const USE_MOCK = true;

// Mock 데이터
const mockWalkSessions: WalkSession[] = [
  {
    id: 1,
    startTime: "2026-05-05T09:00:00",
    endTime: "2026-05-05T09:45:00",
    duration: 2700,
    distance: 3.2,
    avgSpeed: 4.27,
    calories: 180,
    path: [],
    date: "2026-05-05",
  },
  {
    id: 2,
    startTime: "2026-05-04T17:30:00",
    endTime: "2026-05-04T18:15:00",
    duration: 2700,
    distance: 2.8,
    avgSpeed: 3.73,
    calories: 160,
    path: [],
    date: "2026-05-04",
  },
  {
    id: 3,
    startTime: "2026-05-03T10:00:00",
    endTime: "2026-05-03T10:30:00",
    duration: 1800,
    distance: 2.0,
    avgSpeed: 4.0,
    calories: 120,
    path: [],
    date: "2026-05-03",
  },
];

/**
 * 산책 기록 저장
 */
export async function saveWalk(data: CreateWalkData): Promise<WalkSession> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        const newWalk: WalkSession = {
          id: Date.now(),
          ...data,
          date: new Date(data.startTime).toISOString().split("T")[0],
        };
        mockWalkSessions.push(newWalk);
        resolve(newWalk);
      }, 500);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.WALK_CREATE}`,
    {
      method: "POST",
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to save walk");
  }

  return response.json();
}

/**
 * 산책 기록 목록 조회
 */
export async function getWalks(params?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<WalkSession[]> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        let filtered = [...mockWalkSessions];

        if (params?.startDate) {
          filtered = filtered.filter((w) => w.date >= params.startDate!);
        }
        if (params?.endDate) {
          filtered = filtered.filter((w) => w.date <= params.endDate!);
        }
        if (params?.limit) {
          filtered = filtered.slice(0, params.limit);
        }

        resolve(filtered);
      }, 300);
    });
  }

  // 실제 API 호출
  const queryParams = new URLSearchParams();
  if (params?.startDate) queryParams.append("startDate", params.startDate);
  if (params?.endDate) queryParams.append("endDate", params.endDate);
  if (params?.limit) queryParams.append("limit", params.limit.toString());

  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.WALKS}?${queryParams}`,
    {
      method: "GET",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch walks");
  }

  return response.json();
}

/**
 * 특정 산책 기록 상세 조회
 */
export async function getWalk(id: number): Promise<WalkSession> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const walk = mockWalkSessions.find((w) => w.id === id);
        if (walk) {
          resolve(walk);
        } else {
          reject(new Error("Walk not found"));
        }
      }, 300);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.WALK_DETAIL(id)}`,
    {
      method: "GET",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch walk");
  }

  return response.json();
}

/**
 * 산책 통계 조회
 */
export async function getWalkStats(params?: {
  startDate?: string;
  endDate?: string;
}): Promise<WalkStats> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        let filtered = [...mockWalkSessions];

        if (params?.startDate) {
          filtered = filtered.filter((w) => w.date >= params.startDate!);
        }
        if (params?.endDate) {
          filtered = filtered.filter((w) => w.date <= params.endDate!);
        }

        const stats: WalkStats = {
          totalWalks: filtered.length,
          totalDistance: filtered.reduce((sum, w) => sum + w.distance, 0),
          totalDuration: filtered.reduce((sum, w) => sum + w.duration, 0),
          avgDistance: filtered.length > 0
            ? filtered.reduce((sum, w) => sum + w.distance, 0) / filtered.length
            : 0,
          avgDuration: filtered.length > 0
            ? filtered.reduce((sum, w) => sum + w.duration, 0) / filtered.length
            : 0,
        };

        resolve(stats);
      }, 300);
    });
  }

  // 실제 API 호출
  const queryParams = new URLSearchParams();
  if (params?.startDate) queryParams.append("startDate", params.startDate);
  if (params?.endDate) queryParams.append("endDate", params.endDate);

  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.WALK_STATS}?${queryParams}`,
    {
      method: "GET",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch walk stats");
  }

  return response.json();
}

/**
 * 월별 산책 데이터 조회 (캘린더용)
 */
export async function getMonthlyWalkData(year: number, month: number): Promise<MonthlyWalkData> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        const filtered = mockWalkSessions.filter((w) => {
          const walkDate = new Date(w.date);
          return walkDate >= startDate && walkDate <= endDate;
        });

        // 날짜별로 그룹화
        const dayMap = new Map<string, WalkSession[]>();
        filtered.forEach((walk) => {
          const existing = dayMap.get(walk.date) || [];
          dayMap.set(walk.date, [...existing, walk]);
        });

        const days: DailyWalkSummary[] = Array.from(dayMap.entries()).map(([date, walks]) => ({
          date,
          walks,
          totalDistance: walks.reduce((sum, w) => sum + w.distance, 0),
          totalDuration: walks.reduce((sum, w) => sum + w.duration, 0),
          totalCalories: walks.reduce((sum, w) => sum + w.calories, 0),
        }));

        const stats: WalkStats = {
          totalWalks: filtered.length,
          totalDistance: filtered.reduce((sum, w) => sum + w.distance, 0),
          totalDuration: filtered.reduce((sum, w) => sum + w.duration, 0),
          avgDistance: filtered.length > 0
            ? filtered.reduce((sum, w) => sum + w.distance, 0) / filtered.length
            : 0,
          avgDuration: filtered.length > 0
            ? filtered.reduce((sum, w) => sum + w.duration, 0) / filtered.length
            : 0,
        };

        resolve({
          year,
          month,
          days,
          stats,
        });
      }, 300);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.WALK_MONTHLY(year, month)}`,
    {
      method: "GET",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch monthly walk data");
  }

  return response.json();
}

/**
 * 산책 기록 삭제
 */
export async function deleteWalk(id: number): Promise<void> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockWalkSessions.findIndex((w) => w.id === id);
        if (index !== -1) {
          mockWalkSessions.splice(index, 1);
        }
        resolve();
      }, 500);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.WALK_DELETE(id)}`,
    {
      method: "DELETE",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete walk");
  }
}
