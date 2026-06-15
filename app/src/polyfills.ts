// react-native-web 애니메이션이 Node/RN의 global을 참조함 — 브라우저 폴리필
if (typeof globalThis.global === "undefined") {
  (globalThis as typeof globalThis & { global: typeof globalThis }).global =
    globalThis;
}
