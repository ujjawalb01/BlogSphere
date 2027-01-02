import GlassBar from "../components/GlassBar";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";
import FeaturedHero from "../components/FeaturedHero";
import Spinner from "../components/Spinner";
import { LoadError, useFeed } from "../components/Feed";
import { guides } from "./Guide";

export default function Home() {
  const { posts, status, refresh, setPosts, user, follows, toggleFollow } = useFeed();
  const [active, setActive] = useState("Latest stories");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleLike(id) {
    if (!user) return navigate("/login");
    setError("");
    try {
      const { data } = await API.post(`/posts/${id}/like`);
      setPosts(previous => previous.map(post =>
        post._id === id ? { ...post, likes: data.likes } : post));
    } catch {
      setError("Couldn’t update this like. Please try again.");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this story?")) return;
    setError("");
    try {
      await API.delete(`/posts/${id}`);
      setPosts(previous => previous.filter(post => post._id !== id));
    } catch {
      setError("Couldn’t delete this story. Please try again.");
    }
  }

  async function handleComment(id, text) {
    if (!user) return navigate("/login");
    setError("");
    try {
      const { data } = await API.post(`/posts/${id}/comment`, { text });
      setPosts(previous => previous.map(post =>
        post._id === id ? { ...post, comments: data.comments } : post));
      return true;
    } catch {
      setError("Couldn’t save your comment. Please try again.");
    }
  }

  const score = post => (post.likes?.length || 0) * 2 + (post.comments?.length || 0);
  const visible = active === "Following" ? posts.filter(post => follows(post.author?._id))
    : active === "Trending" ? [...posts].sort((a, b) => score(b) - score(a)) : posts;

  const filters = (
    <GlassBar className="shelf-tabs" label="Choose feed">
      {["Latest stories", "Following", "Trending"].map(label => (
        <button key={label} aria-pressed={active === label}
          onClick={() => setActive(label)}>{label}</button>
      ))}
    </GlassBar>
  );

  if (status === "loading") return <Spinner />;
  if (status === "error") return <LoadError retry={refresh} />;
  if (!posts.length) return (
    <>
      <FeaturedHero posts={guides} />
      <p className="community-note">No community stories yet. These guides are part of BlogSphere.</p>
    </>
  );

  return (
    <>
      {error && <p className="notice glass" role="alert">{error}</p>}
      {visible.length ? (
        <FeaturedHero feed={active} posts={visible} filters={filters} actions={{
          currentUser: user, onLike: handleLike, onDelete: handleDelete,
          onAddComment: handleComment, onFollow: toggleFollow
        }} />
      ) : (
        <>
          <div className="shelf-heading">{filters}</div>
          <div className="notice glass">
            {user ? "No recent stories from writers you follow." : "Sign in to follow writers."}
            <Link to={user ? "/explore" : "/login"} className="btn-primary-editorial">
              {user ? "Explore stories" : "Sign in"}
            </Link>
          </div>
        </>
      )}
    </>
  );
}
