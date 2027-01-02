import React, { useRef, useState } from "react";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import { Link } from "react-router-dom";
import StoryCover, { StoryRow } from "./StoryCover";
import useGlassLight from "./useGlassLight";
import PostCard from "./PostCard";

export default function FeaturedHero({ posts, actions, filters, feed }) {
  const cover = useRef(null);

  useGlassLight(cover, true);

  const [selection, setSelection] = useState(null);
  const selectedId = selection?.feed === feed ? selection?.id : null;
  const index = Math.max(0, posts.findIndex(post => post._id === selectedId));
  const lead = posts[index];
  const rest = posts.filter(post => post !== lead);
  function move(delta) {
    setSelection({ feed, id: posts[(index + delta + posts.length) % posts.length]._id });
  }

  return (
    <>
      <section aria-label="Featured stories">
        <StoryCover coverRef={cover} post={lead} feature showDate>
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
