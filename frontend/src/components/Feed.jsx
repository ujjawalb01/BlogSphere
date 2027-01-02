import React, { createContext, useContext, useEffect, useState } from "react";
import API from "../api";

const Feed = createContext(null);
export const useFeed = () => useContext(Feed);
const idOf = item => item?._id || item?.id || item;

export function FeedProvider({ children }) {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [revision, setRevision] = useState(0);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const userId = idOf(user);

  useEffect(() => {
    const controller = new AbortController();
    API.get("/posts", { signal: controller.signal, timeout: 25000 })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(data)) throw new Error("Unexpected posts response");
        setPosts(data);
        setStatus("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [revision]);

  const refresh = () => {
    setStatus("loading");
    setRevision(previous => previous + 1);
  };

  const follows = id => user?.following?.some(item => idOf(item) === id);
  const toggleFollow = async id => {
    if (pending || !user) return;
    setPending(true);
    setNotice("");
    const remove = follows(id);
    try {
      await API.post(`/user/${id}/${remove ? "unfollow" : "follow"}`);
      const list = user.following || [];
      const updated = { ...user, following: remove
        ? list.filter(item => idOf(item) !== id) : [...list, id] };
      if (idOf(JSON.parse(localStorage.getItem("user"))) === userId) {
        localStorage.setItem("user", JSON.stringify(updated));
        setUser(updated);
      }
    } catch {
      setNotice("Couldn’t update your following list. Please try again.");
    } finally {
      setPending(false);
    }
  };

  const writers = [...new Map(posts.filter(p => p.author?._id && p.author._id !== userId)
    .map(p => [p.author._id, p.author])).values()];

  return (
    <Feed.Provider value={{ posts, setPosts, status, refresh, writers, user, userId,
      follows, toggleFollow, pending }}>
      {notice && <p className="notice glass" role="alert">{notice}</p>}
      {children}
    </Feed.Provider>
  );
}

export function LoadError({ retry, item = "stories" }) {
  return (
    <div role="alert" className="notice glass">
      Couldn’t load {item}.
      <button className="btn-secondary-editorial" onClick={retry}>Try again</button>
    </div>
  );
}
