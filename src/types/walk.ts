export interface Location {
  lat: number;
  lng: number;
  timestamp: number;
}

export interface WalkSession {
  id: number;
  startTime: string;
  endTime: string;
  duration: number; // 초 단위
  distance: number; // km 단위
  avgSpeed: number; // km/h
  calories: number;
  path: Location[];
  date: string;
}

export interface CreateWalkData {
  startTime: string;
  endTime: string;
  duration: number;
  distance: number;
  avgSpeed: number;
  calories: number;
  path: Location[];
}

export interface WalkStats {
  totalWalks: number;
  totalDistance: number;
  totalDuration: number;
  avgDistance: number;
  avgDuration: number;
}

export interface DailyWalkSummary {
  date: string;
  walks: WalkSession[];
  totalDistance: number;
  totalDuration: number;
  totalCalories: number;
}

export interface MonthlyWalkData {
  year: number;
  month: number;
  days: DailyWalkSummary[];
  stats: WalkStats;
}
