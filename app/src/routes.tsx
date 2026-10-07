import { createBrowserRouter, redirect } from "react-router";
import { Root } from "@/components/Root";
import { HomeScreen } from "@/screens/HomeScreen";
import { getStoredUser, isAdminUser } from "@/utils/authStorage";
import { WalkScreen } from "@/screens/WalkScreen";
import { AIScreen } from "@/screens/AIScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { PostDetailScreen } from "@/screens/PostDetailScreen";
import { WalkResultScreen } from "@/screens/WalkResultScreen";
import { WalkHistoryScreen } from "@/screens/WalkHistoryScreen";
import { BoardScreen } from "@/screens/BoardScreen";
import { CreatePostScreen } from "@/screens/CreatePostScreen";
import { EditPostScreen } from "@/screens/EditPostScreen";
import { GroupsScreen } from "@/screens/GroupsScreen";
import { CreateGroupScreen } from "@/screens/CreateGroupScreen";
import { CommunityManageScreen } from "@/screens/CommunityManageScreen";
import { LoginScreen } from "@/screens/LoginScreen";
import { SignupScreen } from "@/screens/SignupScreen";
import { FindIdScreen } from "@/screens/FindIdScreen";
import { ResetPasswordScreen } from "@/screens/ResetPasswordScreen";
import { ProfileSettingsScreen } from "@/screens/ProfileSettingsScreen";
import { AdminLayout } from "@/screens/admin/AdminLayout";
import { AdminUsersScreen } from "@/screens/admin/AdminUsersScreen";
import { AdminCommunitiesScreen } from "@/screens/admin/AdminCommunitiesScreen";
import { AdminCommunityMembersScreen } from "@/screens/admin/AdminCommunityMembersScreen";
import { AdminCommunityCategoriesScreen } from "@/screens/admin/AdminCommunityCategoriesScreen";
import { AdminPostsScreen } from "@/screens/admin/AdminPostsScreen";
import { AdminRegionsScreen } from "@/screens/admin/AdminRegionsScreen";

function redirectIndex() {
  return redirect(getStoredUser() ? "/home" : "/login");
}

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

function requireAdmin() {
  if (!isAdminUser()) {
    return redirect("/home");
  }
  return null;
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, loader: redirectIndex },
      { path: "home", loader: requireAuthForHome, Component: HomeScreen },
      { path: "login", loader: redirectIfLoggedIn, Component: LoginScreen },
      { path: "walk", Component: WalkScreen },
      { path: "ai", Component: AIScreen },
      { path: "settings", Component: SettingsScreen },
      {
        path: "settings/profile",
        loader: requireAuthForHome,
        Component: ProfileSettingsScreen,
      },
      { path: "post/:id", Component: PostDetailScreen },
      {
        path: "post/:id/edit",
        loader: requireAuthForHome,
        Component: EditPostScreen,
      },
      { path: "walk-result", Component: WalkResultScreen },
      { path: "walk-result/:walkId", Component: WalkResultScreen },
      { path: "walk-history", Component: WalkHistoryScreen },
      { path: "board/:boardId", Component: BoardScreen },
      { path: "board/:boardId/create", Component: CreatePostScreen },
      {
        path: "board/:boardId/manage",
        loader: requireAuthForHome,
        Component: CommunityManageScreen,
      },
      { path: "groups", Component: GroupsScreen },
      { path: "groups/create", Component: CreateGroupScreen },
      { path: "admin", Component: AdminLayout, loader: requireAdmin, children: [
      { index: true, loader: () => redirect("/admin/communities") },
      { path: "users", Component: AdminUsersScreen },
      { path: "communities", children: [
        { index: true, Component: AdminCommunitiesScreen },
        { path: ":communityId/members", Component: AdminCommunityMembersScreen },
        { path: ":communityId/categories", Component: AdminCommunityCategoriesScreen },
        { path: ":communityId/posts", Component: AdminPostsScreen },
      ]},
      { path: "regions", Component: AdminRegionsScreen },
    ],
  },
    ],
  },
 { path: "signup", loader: redirectIfLoggedIn, Component: SignupScreen },
 {
        path: "reset-password",
        loader: redirectIfLoggedIn,
        Component: ResetPasswordScreen,
      },
  { path: "find-id", loader: redirectIfLoggedIn, Component: FindIdScreen },
]);
