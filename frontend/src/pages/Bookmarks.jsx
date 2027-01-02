import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BiBookmark, BiCompass } from "react-icons/bi";
import { LoadError } from "../components/Feed";
import StoryCover from "../components/StoryCover";
import { guides } from "./Guide";
import API from "../api";
import Spinner from "../components/Spinner";

export default function Bookmarks() {
  const [bookmarkedPosts, setBookmarkedPosts] = useState([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  // User-specific bookmark key so each account has isolated bookmarks
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
  const bookmarkKey = currentUser?._id
    ? `bookmarked_posts_${currentUser._id}`
    : currentUser?.id
    ? `bookmarked_posts_${currentUser.id}`
    : null;

  const loadBookmarks = async () => {
    setError(false);
    setLoading(true);
    try {
      const savedIds = bookmarkKey
        ? JSON.parse(localStorage.getItem(bookmarkKey) || "[]")
        : [];
      if (savedIds.length === 0) {
        setBookmarkedPosts([]);
        setLoading(false);
        return;
      }

      const posts = savedIds.some(id => !id.startsWith("guide:"))
        ? (await API.get("/posts", { timeout: 25000 })).data : [];
      const matched = [...posts, ...guides].filter(post => savedIds.includes(post._id));
      setBookmarkedPosts(matched);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookmarks();

    const handleUpdate = () => loadBookmarks();
    window.addEventListener("bookmarksUpdated", handleUpdate);
    return () => window.removeEventListener("bookmarksUpdated", handleUpdate);
  }, [bookmarkKey]);

  return (
    <div className="w-full page-fade-in pb-12">
      <div className="mb-8 border-b border-[var(--line)] pb-6">
        <h1 className="font-serif text-4xl">Bookmarks</h1>
      </div>

      {!bookmarkKey ? (
        <div className="notice glass">Sign in to save stories on this device.
          <Link to="/login" className="btn-primary-editorial">Sign in</Link>
        </div>
      ) : error ? <LoadError retry={loadBookmarks} item="bookmarks" /> : loading ? (
        <Spinner />
      ) : bookmarkedPosts.length === 0 ? (
        <div className="editorial-card rounded-3xl p-12 sm:p-16 text-center my-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-raised)] border border-[var(--line-strong)] text-2xl text-[var(--accent)] mb-4">
            <BiBookmark size={26} />
          </div>
          <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--ink)] mb-2">
            Your reading list is empty
          </h3>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto mb-6 leading-relaxed">
            Whenever you come across a story you love, tap the bookmark icon on any card to save it here for later.
          </p>
          <Link to="/explore" className="btn-primary-editorial text-xs">
            <BiCompass size={16} />
            <span>Discover Stories</span>
          </Link>
        </div>
      ) : (
        <div className="story-grid">
          {bookmarkedPosts.map(post => <StoryCover key={post._id} post={post} />)}
        </div>
      )}
    </div>
  );
}
