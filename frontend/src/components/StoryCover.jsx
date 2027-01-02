import React, { useEffect, useState } from "react";
import StoryImage from "./StoryImage";
import { Link, useNavigate } from "react-router-dom";
import { BiBookmark, BiSolidBookmark, BiBookOpen, BiRightArrowAlt } from "react-icons/bi";

export function storyPath(post) {
  return post.guidePath || `/post/${post._id}`;
}

function coverUrl(post) {
  const photo = post.media?.find(item => item?.url && item.type !== "video");
  return photo?.url || (post.mediaType !== "video" ? post.mediaUrl : null);
}

function firstLetter(title) {
  const initial = title?.match(/[\p{L}\p{N}]\p{M}*/u)?.[0] || "B";
  return initial.toUpperCase();
}

export function Bookmark({ post, className = "" }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const key = user && `bookmarked_posts_${user._id || user.id}`;
  function readIds() {
    try {
      const ids = key && JSON.parse(localStorage.getItem(key));
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  }
  const [saved, setSaved] = useState(() => readIds().includes(post._id));
  useEffect(() => {
    const sync = event => {
      if (event.detail?.post?._id === post._id) setSaved(event.detail.saved);
    };
    window.addEventListener("bookmarksUpdated", sync);
    return () => window.removeEventListener("bookmarksUpdated", sync);
  }, [post._id]);

  function toggle() {
    if (!key) return navigate("/login");
    const ids = readIds();
    const remove = ids.includes(post._id);
    const updated = remove ? ids.filter(id => id !== post._id) : [...ids, post._id];
    localStorage.setItem(key, JSON.stringify(updated));
    setSaved(!remove);
    window.dispatchEvent(new CustomEvent("bookmarksUpdated", { detail: { post, saved: !remove } }));
  }
  return (
    <button className={`round-action ${className}`} aria-pressed={saved}
      aria-label={`${saved ? "Unsave" : "Save"} ${post.title}`} onClick={toggle}>
      {saved ? <BiSolidBookmark size={20} /> : <BiBookmark size={20} />}
    </button>
  );
}

export function StoryMeta({ post, showDate = false }) {
  const date = showDate && post.createdAt ? new Date(post.createdAt) : null;
  const label = date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : post.author?.name || "Community story";
  const minutes = Math.max(1, Math.ceil((post.content?.trim().split(/\s+/).length || 0) / 200));
  return (
    <div className="story-meta">
      <span>{post.guidePath ? "BlogSphere" : label}</span>
      <span>{minutes} min read</span>
    </div>
  );
}

// The initial is typeset from the story itself. No placeholder photo is requested.
export function Letterpress({ title }) {
  const letter = firstLetter(title);
  return (
    <div className="letterpress" aria-hidden="true">
      <span>{letter}</span>
    </div>
  );
}

export default function StoryCover({ post, coverRef, feature = false, showDate = false, children }) {
  const url = coverUrl(post);
  const [failed, setFailed] = useState(null);
  const photo = url && failed !== url;
  const Heading = feature ? "h1" : "h2";
  return (
    <article ref={coverRef} className={`story-cover ${feature ? "feature" : "tile"} ${photo ? "with-photo" : "type-cover"}`}>
      <Link to={storyPath(post)} className="cover-link" aria-label={`Read ${post.title}`}>
        {photo ? (
          <StoryImage className="cover-photo" key={url} post={post} url={url} variant={feature ? "feature" : "tile"}
            onError={() => setFailed(url)} />
        ) : <Letterpress title={post.title} />}
        <div className="glass cover-caption">
          <div>
            <StoryMeta post={post} showDate={showDate} />
            <Heading>{post.title}</Heading>
            {!photo && post.content && <p>{post.content}</p>}
          </div>
          <BiRightArrowAlt aria-hidden="true" size={26} />
        </div>
      </Link>
      {feature && <span className="glass cover-label"><BiBookOpen size={17} />
        {post.guidePath ? "Writing guide" : "Featured story"}
      </span>}
      <Bookmark key={post._id} post={post} className="glass cover-save" />
      {children}
    </article>
  );
}

export function StoryRow({ post, children }) {
  const [failed, setFailed] = useState(false);
  const url = coverUrl(post);
  return (
    <article className="story-row">
      <div className="row-summary">
        <Link to={storyPath(post)} className="row-link">
          <div className="row-picture">
            {url && !failed ? <StoryImage variant="thumb" post={post} url={url} onError={() => setFailed(true)} />
              : <Letterpress title={post.title} />}
          </div>
          <div>
            <h3>{post.title}</h3>
            <StoryMeta post={post} showDate />
            {(!url || failed) && <p>{post.content}</p>}
          </div>
        </Link>
        <Bookmark post={post} />
      </div>
      {children}
    </article>
  );
}
