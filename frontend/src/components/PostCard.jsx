import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  BiHeart,
  BiSolidHeart,
  BiCommentDetail,
  BiShareAlt,
  BiLink,
  BiTrash,
  BiSend,
  BiCheck, BiImages, BiPlayCircle
} from "react-icons/bi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import ShareModal from "./ShareModal";

export default function PostCard({
  post,
  onLike,
  onDelete,
  onFollow,
  onAddComment,
  currentUser
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const [copied, setCopied] = useState(false);

  // Normalize media
  let mediaList = post.media || [];
  if (post.mediaUrl && mediaList.length === 0) {
    mediaList = [{ url: post.mediaUrl, type: post.mediaType || "image" }];
  }

  const currentUserId = currentUser?._id?.toString() || currentUser?.id?.toString();
  const authorId = post.author?._id?.toString() || post.author?.toString();
  const isOwner = currentUserId && authorId && currentUserId === authorId;
  const isLiked = post.likes?.some((id) => (id?._id || id)?.toString() === currentUserId);

  const isFollowing = currentUser?.following?.some((id) => {
    const fid = typeof id === "string" ? id : id?._id?.toString() || id?.toString();
    return fid === authorId;
  });

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.origin + "/post/" + post._id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (await onAddComment(post._id, commentText.trim())) setCommentText("");
  };

  const hasVideo = mediaList.some(item => item.type === "video");
  return (
    <>
      <div className="story-actions">
        {post.author?._id && <Link className="byline" to={`/profile/${authorId}`}>{post.author.name}</Link>}
        {currentUser && post.author?._id && !isOwner &&
          <button onClick={() => onFollow(authorId)}>{isFollowing ? "Following" : "Follow"}</button>}
        <button aria-label={isLiked ? "Unlike" : "Like story"} onClick={() => onLike(post._id)}>
          {isLiked ? <BiSolidHeart /> : <BiHeart />}{post.likes?.length || 0}
        </button>
        <button aria-label="View discussion" aria-expanded={showComments}
          onClick={() => setShowComments(value => !value)}>
          <BiCommentDetail />{post.comments?.length || 0}
        </button>
        {(hasVideo || mediaList.length > 1) && (
          <button aria-expanded={showMedia} aria-label="View attachments"
            onClick={() => setShowMedia(value => !value)}>
            {hasVideo ? <BiPlayCircle /> : <BiImages />}{mediaList.length}
          </button>
        )}
        <button aria-label="Share story" onClick={() => setIsShareOpen(true)}><BiShareAlt /></button>
        <button aria-label={copied ? "Link copied" : "Copy link"} onClick={copyLink}>
          {copied ? <BiCheck /> : <BiLink />}
        </button>
        {isOwner && <button aria-label="Delete story" onClick={() => onDelete(post._id)}><BiTrash /></button>}
      </div>
      {showMedia && (
        <div className="w-full bg-black/40 border-b border-[var(--line)] overflow-hidden">
          <Swiper
            modules={[Pagination, Navigation]}
            pagination={{ clickable: true }}
            navigation={mediaList.length > 1}
            className="w-full h-56 sm:h-96"
          >
            {mediaList.map((item, index) => (
              <SwiperSlide key={index} className="flex items-center justify-center bg-black/20">
                {item.type === "video" ? (
                  <video controls className="w-full h-full object-contain">
                    <source src={item.url} />
                  </video>
                ) : (
                  <Link
                    to={`/post/${post._id}`}
                    className="flex h-full w-full items-center justify-center overflow-hidden"
                    aria-label={`Open ${post.title}`}
                  >
                    <img
                      src={item.url}
                      alt={`Media slide ${index + 1}`}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </Link>
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}

      {/* INLINE COMMENT SECTION */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-[var(--line)] page-fade-in">
          {/* Comment List */}
          <div className="max-h-48 overflow-y-auto space-y-3 mb-4 pr-1">
            {post.comments?.length > 0 ? (
              post.comments.map((c, idx) => (
                <div
                  key={c._id || idx}
                  className="flex items-start gap-2.5 text-xs bg-[var(--surface-hover)] rounded-xl p-2.5 border border-[var(--line)]"
                >
                  <div className="h-6 w-6 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] font-bold flex items-center justify-center shrink-0 text-[10px]">
                    {(c.user?.name?.charAt(0) || "U").toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-[var(--ink)] mr-2">
                      {c.user?.name || "Reader"}:
                    </span>
                    <span className="text-[var(--ink-secondary)] leading-relaxed">
                      {c.text}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-[var(--ink-muted)] py-3 italic">
                No comments yet. Be the first to join the conversation.
              </p>
            )}
          </div>

          {/* Add Comment Input */}
          {currentUser ? (
            <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 min-w-0">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                aria-label="Add a comment" placeholder="Add a comment"
                className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-xs text-[var(--ink)] placeholder-[var(--ink-muted)] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit" aria-label="Post comment"
                className="btn-primary-editorial shrink-0 text-xs py-2 px-3 sm:px-3.5"
              >
                <BiSend size={14} />
                <span className="hidden sm:inline">Post</span>
              </button>
            </form>
          ) : (
            <p className="text-xs text-[var(--ink-muted)] text-center py-2">
              <Link to="/login" className="text-[var(--accent)] font-medium hover:underline">
                Sign in
              </Link>{" "}
              to share your thoughts.
            </p>
          )}
        </div>
      )}

      {/* Share Modal */}
      {isShareOpen && (
        <ShareModal post={post} onClose={() => setIsShareOpen(false)} />
      )}
    </>
  );
}
