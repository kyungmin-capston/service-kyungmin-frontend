import { createBrowserRouter, redirect } from "react-router";
import { Root } from "@/components/Root";
import { HomeScreen } from "@/screens/HomeScreen";
import { getStoredUser } from "@/utils/authStorage";
import { WalkScreen } from "@/screens/WalkScreen";
import { AIScreen } from "@/screens/AIScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { PostDetailScreen } from "@/screens/PostDetailScreen";
import { WalkResultScreen } from "@/screens/WalkResultScreen";
import { WalkHistoryScreen } from "@/screens/WalkHistoryScreen";
import { BoardScreen } from "@/screens/BoardScreen";
import { CreatePostScreen } from "@/screens/CreatePostScreen";
import { GroupsScreen } from "@/screens/GroupsScreen";
import { CreateGroupScreen } from "@/screens/CreateGroupScreen";
import { LoginScreen } from "@/screens/LoginScreen";

function requireAuthForHome() {
  if (!getStoredUser()) {
    return redirect("/login");
  }
  return null;
}

function redirectIfLoggedIn() {
  if (getStoredUser()) {
    return redirect("/");
  }
  return null;
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { path: "home", loader: requireAuthForHome, Component: HomeScreen },
      { path: "login", loader: redirectIfLoggedIn, Component: LoginScreen },
      { path: "walk", Component: WalkScreen },
      { path: "ai", Component: AIScreen },
      { path: "settings", Component: SettingsScreen },
      { path: "post/:id", Component: PostDetailScreen },
      { path: "walk-result", Component: WalkResultScreen },
      { path: "walk-history", Component: WalkHistoryScreen },
      { path: "board/:boardId", Component: BoardScreen },
      { path: "board/:boardId/create", Component: CreatePostScreen },
      { path: "groups", Component: GroupsScreen },
      { path: "groups/create", Component: CreateGroupScreen },
    ],
  },
]);