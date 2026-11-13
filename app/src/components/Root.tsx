import { Outlet, useLocation } from "react-router";
import { BottomNavigation } from "./BottomNavigation";
import { View } from "react-native";
import { classStyle } from "@/styles/classNames";

export function Root() {
  const location = useLocation();
  const hideNavRoutes = ["/walk-result", "/login"];
  const isAdminRoute = location.pathname.startsWith("/admin");
  const shouldHideNav =
    hideNavRoutes.includes(location.pathname) || location.pathname.startsWith("/walk-result/") || isAdminRoute;

  return (
    <View style={classStyle("root__container", isAdminRoute && "root__container-full-screen")}>
      <View style={classStyle("root__content")}>
        <Outlet />
      </View>
      {!shouldHideNav && <BottomNavigation />}
    </View>
  );
}
