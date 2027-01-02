import React, { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import { FeedProvider } from "./components/Feed";
import WriteGate from "./components/WriteGate";
import Guide, { guides } from "./pages/Guide";
import DiscoverySidebar from "./components/DiscoverySidebar";
import BottomNav from "./components/BottomNav";

import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Bookmarks from "./pages/Bookmarks";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CreatePost from "./pages/CreatePost";
import Profile from "./pages/Profile";
import PostDetails from "./pages/PostDetails";
import EditPost from "./pages/EditPost";
import SearchPage from "./pages/SearchPage";
import Spinner from "./components/Spinner";
import Notifications from "./pages/Notifications";
import UserProfile from "./pages/UserProfile";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

const Messenger = lazy(() => import("./pages/Messenger"));

const titles = {
  "": "Home", explore: "Explore", bookmarks: "Bookmarks", login: "Sign in",
  register: "Create account", "forgot-password": "Forgot password", "reset-password": "Reset password",
  create: "Write a story", profile: "Profile", post: "Story", edit: "Edit story", search: "Search",
  messenger: "Messages", notifications: "Notifications",
};

function ReadingLayout({ children }) {
  return (
    <FeedProvider>
      <main>{children}</main>
      <DiscoverySidebar />
    </FeedProvider>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const [, route, slug] = pathname.split("/");
  const isAuthPage = ["login", "register", "forgot-password", "reset-password"].includes(route);
  const isFeed = route === "" || route === "explore";
  useEffect(() => {
    const title = route === "guide" ? guides.find(item => item.slug === slug)?.title : titles[route];
    document.title = title ? title + " · BlogSphere" : "BlogSphere";
    window.scrollTo({top: 0, behavior: "instant"});
  }, [pathname]);

  const content = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/bookmarks" element={<Bookmarks />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/guide/:slug" element={<Guide />} />
      <Route path="/create" element={localStorage.getItem("token") ? <CreatePost /> : <WriteGate />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/post/:id" element={<PostDetails />} />
      <Route path="/edit/:id" element={<EditPost />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/profile/:id" element={<UserProfile />} />
      <Route path="/messenger" element={<Suspense fallback={<Spinner />}><Messenger /></Suspense>} />
      <Route path="/notifications" element={<Notifications />} />
    </Routes>
  );

  return (
    <div className="site">
      <Navbar />
      <div className="frame">
        {isFeed ? <ReadingLayout>{content}</ReadingLayout> : (
          <main className={isAuthPage ? "account" : route === "messenger" ? "inner-page messages" : "inner-page"}>{content}</main>
        )}
      </div>
      {!isAuthPage && <BottomNav />}
    </div>
  );
}
