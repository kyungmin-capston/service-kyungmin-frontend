import { StyleSheet } from "react-native";
import { colors } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    maxWidth: 480,
    marginLeft: "auto",
    marginRight: "auto",
    width: "100%",
    height: "100vh",
  },
  content: {
    flex: 1,
    overflow: "auto",
  },
  containerFullScreen: {
    maxWidth: "100%",
    width: "100vw",
    marginLeft: 0,
    marginRight: 0,
  },
});
