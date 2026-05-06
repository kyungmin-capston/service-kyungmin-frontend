import { Outlet, useLocation } from "react-router";
import { BottomNavigation } from "./BottomNavigation";
import { View } from "react-native";
import { styles } from "@/styles/components/Root.styles";

export function Root() {
  const location = useLocation();
  const hideNavRoutes = ["/walk-result", "/login"];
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
