import type { CapacitorConfig } from "@capacitor/cli";

// 앱 WebView origin은 https://localhost 가 되므로 백엔드 CORS(appOrigins)에 이미 허용되어 있다.
const config: CapacitorConfig = {
  appId: "com.kyungmin.app",
  appName: "반려동물 커뮤니티",
  webDir: "dist",
  android: {
    // 디버그 빌드에서만 chrome://inspect 로 WebView 디버깅 허용
    webContentsDebuggingEnabled: true,
  },
};

export default config;
