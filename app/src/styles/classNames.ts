import type { ImageStyle, TextStyle, ViewStyle } from "react-native";

type ClassNameValue = string | false | null | undefined;

/**
 * react-native-web 컴포넌트(View, Text, TouchableOpacity ...)에 SCSS 클래스를 적용하기 위한 style 값
 * react-native-web 은 `$$css: true` 객체의 값을 className 으로 그대로 출력한다
 *
 * 사용 예:
 *   <View style={classStyle("login-screen__card")} />
 *   <TextInput style={classStyle("login-screen__input", focused && "login-screen__input-focused")} />
 *   <View style={[classStyle("home-screen__bar"), { width: `${percent}%` }]} />  // 동적 값은 인라인 style 과 함께 사용
 */
export function classStyle(...classNameList: ClassNameValue[]): ViewStyle & TextStyle & ImageStyle {
  const style: Record<string, string | true> = { $$css: true };
  for (const className of classNameList) {
    if (!className) continue;
    for (const name of className.split(" ")) {
      if (name) style[name] = name;
    }
  }
  return style as unknown as ViewStyle & TextStyle & ImageStyle;
}

/**
 * DOM 요소(img, div, select ...)용 className 문자열 결합
 */
export function classNames(...classNameList: ClassNameValue[]): string {
  return classNameList.filter(Boolean).join(" ");
}
