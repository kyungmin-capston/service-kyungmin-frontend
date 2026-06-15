const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$/;

export const PASSWORD_VALIDATION_MESSAGE =
  "비밀번호는 8~16자의 영문, 숫자, 특수문자를 모두 포함해야 합니다.";

export const PASSWORD_PLACEHOLDER = "8~16자 영문·숫자·특수문자 조합";

export function isValidPassword(password: string): boolean {
  return PASSWORD_PATTERN.test(password);
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return "비밀번호를 입력해주세요.";
  }
  if (!isValidPassword(password)) {
    return PASSWORD_VALIDATION_MESSAGE;
  }
  return null;
}
