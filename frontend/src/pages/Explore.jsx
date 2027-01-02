import GlassBar from "../components/GlassBar";
import React from "react";
import { useSearchParams } from "react-router-dom";
import Spinner from "../components/Spinner";
import { LoadError, useFeed } from "../components/Feed";
import StoryCover from "../components/StoryCover";
import { guides } from "./Guide";

export default function Explore() {
  const { posts, status, refresh } = useFeed();
  const [params, setParams] = useSearchParams();
  const topic = params.get("topic") || "";
  const topics = [...new Set(["Technology", "Design", "Writing", "Culture", "Productivity", "Lifestyle", topic])];
  const stories = posts.length ? posts.filter(post =>
    (post.title + " " + post.content).toLowerCase().includes(topic.toLowerCase())) : guides;
  if (status === "loading") return <Spinner />;
  if (status === "error") return <LoadError retry={refresh} />;

  return (
    <>
      <h1 className="section-title">{posts.length ? "Explore" : "Writing guides"}</h1>
      {posts.length > 0 && (
        <GlassBar className="topics" label="Filter by topic">
          {["", ...topics.filter(Boolean)].map(label => (
            <button key={label} aria-pressed={topic === label}
              onClick={() => setParams(label ? { topic: label } : {})}>
              {label || "All topics"}
            </button>
          ))}
        </GlassBar>
      )}
      {!stories.length ? (
        <div className="notice glass">No stories match this topic.
          <button className="btn-secondary-editorial" onClick={() => setParams({})}>All stories</button>
        </div>
      ) : (
        <div className={stories.length >= 3 ? "story-grid gallery" : "story-grid"}>
          {stories.map(post => <StoryCover key={post._id} post={post} />)}
        </div>
      )}
    </>
  );
}
