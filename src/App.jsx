import { useEffect } from "react";
import { useStore } from "./utils/store";
import { useSocketEvents } from "./hooks/useSocketEvents";
import SplashPage from "./pages/SplashPage";
import ProfilePage from "./pages/ProfilePage";
import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import GroupChatPage from "./pages/GroupChatPage";
import CallOverlay from "./components/CallOverlay";
import "./App.css";

export default function App() {
  const { verified, registered, activeChatUser, activeChatGroup, callState, theme } = useStore();
  useSocketEvents();

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app-root">
      {!verified && <SplashPage />}
      {verified && !registered && <ProfilePage />}
      {verified && registered && !activeChatUser && !activeChatGroup && <HomePage />}
      {verified && registered && activeChatUser && <ChatPage user={activeChatUser} />}
      {verified && registered && activeChatGroup && <GroupChatPage group={activeChatGroup} />}
      {callState && <CallOverlay />}
    </div>
  );
}
