import BookIllustration from "./BookIllustration";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BiRefresh } from "react-icons/bi";
import { useFeed } from "./Feed";

const prompts = [
  "Describe a place you know by heart without using its name.",
  "Write a conversation in which neither person answers the question.",
  "What would you leave in the pocket of a borrowed coat?",
  "Tell the story of a photograph from just outside the frame.",
  "Start with the last thing you heard before falling asleep.",
];

export default function DiscoverySidebar() {
  const { posts, writers, user, follows, toggleFollow, pending, status } = useFeed();
  const [index, setIndex] = useState(0);
  const counts = new Map();
  for (const post of posts) {
    const tags = (post.title + " " + post.content).toLowerCase().match(/#[\p{L}\p{N}_]+/gu) || [];
    for (const tag of new Set(tags)) counts.set(tag, (counts.get(tag) || 0) + 1);
  }
  const topics = [...counts].sort((a,b) => b[1] - a[1]).slice(0, 6);

  return (
    <aside className="discovery">
      {status === "ready" && writers.length > 0 && (
        <section className="glass">
          <h2>Writers to follow</h2>
          {writers.slice(0, 5).map(writer => (
            <div key={writer._id} className="writer-line">
              <Link to={`/profile/${writer._id}`}>
                {writer.avatar ? <img alt="" src={writer.avatar} /> : <span>{writer.name?.[0]}</span>}
                <span className="truncate">{writer.name}</span>
              </Link>
              {user ? <button disabled={pending} onClick={() => toggleFollow(writer._id)}>
                {follows(writer._id) ? "Following" : "Follow"}
              </button> : <Link to="/login">Follow</Link>}
            </div>
          ))}
        </section>
      )}
      {topics.length > 0 && (
        <section className="glass">
          <h2>Topics in the feed</h2>
          <div className="flex flex-wrap gap-2">
            {topics.map(([tag]) => <Link className="topic-chip" key={tag}
              to={`/explore?topic=${encodeURIComponent(tag)}`}>{tag}</Link>)}
          </div>
        </section>
      )}
      <section className="glass prompt">
        <div className="flex items-center justify-between">
          <h2>Writing prompt</h2>
          <button aria-label="Next prompt" title="Next prompt"
            onClick={() => setIndex((index + 1) % prompts.length)}><BiRefresh size={24} /></button>
        </div>
        <p aria-live="polite">{prompts[index]}</p>
        <span>{index + 1} / {prompts.length}</span>
        <BookIllustration />
      </section>
      <div className="footer-links">
        <Link to="/search">Search</Link><Link to="/bookmarks">Bookmarks</Link>
        <span>© {new Date().getFullYear()} BlogSphere</span>
      </div>
    </aside>
  );
}
