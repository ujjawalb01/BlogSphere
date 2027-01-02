import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  BiSearch,
  BiMessageRoundedDots,
  BiBell,
  BiSun,
  BiMoon,
  BiEdit,
  BiBookmark,
  BiUser,
  BiLogOut,
  BiChevronDown
} from "react-icons/bi";
import Sidebar from "./Sidebar";
import API, { SOCKET_BASE_URL } from "../api";
import { io } from "socket.io-client";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => setDropdownOpen(false), [location.pathname]);
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [unreadMsgs, setUnreadMsgs] = useState(0);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sync theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch unread counts & socket events
  useEffect(() => {
    if (!user) return;

    const fetchCounts = async () => {
      try {
        const notifRes = await API.get("/notifications/unread/count");
        setUnreadNotifs(notifRes.data?.count || 0);

        const msgRes = await API.get("/messages/unread/count");
        setUnreadMsgs(msgRes.data?.count || 0);
      } catch (err) {
        console.error("Failed to fetch unread counts", err);
      }
    };

    fetchCounts();

    const handleRefresh = () => fetchCounts();
    window.addEventListener("refreshCounts", handleRefresh);

    const socket = io(SOCKET_BASE_URL, { transports: ["websocket", "polling"] });

    socket.on("connect", () => {
      socket.emit("join_room", user._id || user.id);
    });

    socket.on("newNotification", () => {
      setUnreadNotifs((prev) => prev + 1);
    });

    socket.on("newMessage", () => {
      setUnreadMsgs((prev) => prev + 1);
    });

    return () => {
      window.removeEventListener("refreshCounts", handleRefresh);
      socket.disconnect();
    };
  }, [user?._id || user?.id]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setDropdownOpen(false);
    navigate("/login");
  };

  return (
    <header className="masthead">
      <div className="mast-inner">
        <Link to="/" className="wordmark" aria-label="BlogSphere home">
          <img src="/fold.svg" width="30" height="30" alt="" />
          <span>BlogSphere</span>
        </Link>
        <Sidebar />
        <div className="mast-actions">
          <Link to="/search" className="round-action" aria-label="Search">
            <BiSearch size={21} />
          </Link>
          <button type="button" onClick={toggleTheme} className="round-action glass"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
            {theme === "dark" ? <BiSun size={20} /> : <BiMoon size={20} />}
          </button>
          {user ? (
            <>
              {/* Messages Link */}
              <Link
                to="/messenger"
                className="inbox-link relative hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] transition"
                title="Direct Messages"
              >
                <BiMessageRoundedDots size={19} />
                {unreadMsgs > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm">
                    {unreadMsgs > 9 ? "9+" : unreadMsgs}
                  </span>
                )}
              </Link>

              {/* Notifications Link */}
              <Link
                to="/notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] transition"
                title="Notifications"
              >
                <BiBell size={19} />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm">
                    {unreadNotifs > 9 ? "9+" : unreadNotifs}
                  </span>
                )}
              </Link>

              {/* User Dropdown Menu */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 sm:pr-2 hover:border-[var(--line-strong)] transition"
                  aria-label="Account menu"
                  aria-expanded={dropdownOpen}
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] font-semibold text-xs text-[var(--accent-ink)] overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                    ) : (
                      (user.name?.charAt(0) || "U").toUpperCase()
                    )}
                  </div>
                  <BiChevronDown size={14} className="hidden sm:block text-[var(--ink-muted)]" />
                </button>

                {/* Dropdown Card */}
                {dropdownOpen && (
                  <div className="glass menu-panel absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 shadow-card z-50 page-fade-in">
                    <div className="border-b border-[var(--line)] px-3 py-2.5">
                      <p className="font-semibold text-sm text-[var(--ink)] truncate">{user.name}</p>
                      <p className="text-xs text-[var(--ink-muted)] truncate">@{user.username || user.email}</p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] transition"
                      >
                        <BiUser size={17} />
                        <span>Profile</span>
                      </Link>

                      <Link
                        to="/bookmarks"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] transition"
                      >
                        <BiBookmark size={17} />
                        <span>Saved Bookmarks</span>
                      </Link>

                    </div>

                    <div className="border-t border-[var(--line)] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 transition"
                      >
                        <BiLogOut size={17} />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link to="/login" className="sign-link">Sign in</Link>
          )}
          <Link to="/create" className="desktop-write btn-primary-editorial" aria-label="Write a story">
            <BiEdit size={18} /><span>Write</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
