import React, { useEffect, useRef, useState } from "react";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import { Link } from "react-router-dom";
import StoryCover, { StoryRow } from "./StoryCover";
import PostCard from "./PostCard";

export default function FeaturedHero({ posts, actions, filters }) {
  const section = useRef(null);

  useEffect(() => {
    const cover = section.current.querySelector(".feature");
    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame;
    function reset() {
      cancelAnimationFrame(frame);
      cover.style.removeProperty("--pan-x");
      cover.style.removeProperty("--pan-y");
      cover.style.removeProperty("--reflection");
    }
    function follow(event) {
      if (!motion.matches || event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = cover.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        cover.style.setProperty("--pan-x", (0.5 - x) * 14 + "px");
        cover.style.setProperty("--pan-y", (0.5 - y) * 8 + "px");
        cover.style.setProperty("--reflection", x * 100 + "%");
      });
    }
    cover.addEventListener("pointermove", follow);
    cover.addEventListener("pointerleave", reset);
    cover.addEventListener("pointercancel", reset);
    motion.addEventListener("change", reset);
    return () => {
      reset();
      cover.removeEventListener("pointermove", follow);
      cover.removeEventListener("pointerleave", reset);
      cover.removeEventListener("pointercancel", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);

  const [selectedId, setSelectedId] = useState(null);
  const index = Math.max(0, posts.findIndex(post => post._id === selectedId));
  const lead = posts[index];
  const rest = posts.filter(post => post !== lead);
  function move(delta) {
    setSelectedId(posts[(index + delta + posts.length) % posts.length]._id);
  }

  return (
    <>
      <section ref={section} aria-label="Featured stories">
        <StoryCover post={lead} feature showDate>
          {posts.length > 1 && (
            <div className="glass cover-stepper">
              <button aria-label="Previous story" onClick={() => move(-1)}><BiChevronLeft size={22} /></button>
              <span aria-live="polite" aria-atomic="true">
                <span className="sr-only">{lead.title}, </span>{index + 1} / {posts.length}
              </span>
              <button aria-label="Next story" onClick={() => move(1)}><BiChevronRight size={22} /></button>
            </div>
          )}
        </StoryCover>
        {!lead.guidePath && <PostCard key={lead._id} post={lead} {...actions} />}
      </section>
      <div className="shelf-heading">
        {filters || <h2>Writing guides</h2>}
        <Link to="/explore">Explore <BiChevronRight size={18} /></Link>
      </div>
      <div className="story-rows">
        {rest.slice(0, 2).map(post => (
          <StoryRow post={post} key={post._id}>
            {!post.guidePath && <PostCard post={post} {...actions} />}
          </StoryRow>
        ))}
      </div>
      {rest.length > 2 && (
        <div className="story-grid">
          {rest.slice(2).map(post => (
            <div key={post._id}>
              <StoryCover post={post} showDate />
              <PostCard post={post} {...actions} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
