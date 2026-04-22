import { Outlet, useLocation } from "react-router";
import { BottomNavigation } from "./components/BottomNavigation";
import { View, StyleSheet } from "react-native";

export function Root() {
  const location = useLocation();
  const hideNavRoutes = ["/walk-result"];
  const shouldHideNav = hideNavRoutes.includes(location.pathname);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Outlet />
      </View>
      {!shouldHideNav && <BottomNavigation />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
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
});
