import React from "react";

const sizes = {
  feature: "(max-width: 680px) calc(100vw - 32px), (max-width: 1287px) 92vw, 1184px",
  tile: "(max-width: 680px) calc(100vw - 32px), (max-width: 1287px) 46vw, 580px",
  reader: "(max-width: 736px) 90vw, 640px",
};

export default function StoryImage({ post, url, variant, ...props }) {
  // Only bundled guide images have pre-sized local variants.
  const slug = post.guidePath && post.slug;
  const thumb = variant === "thumb";
  const responsive = slug && !thumb;
  const priority = variant === "feature" || variant === "reader";
  return (
    <img
      {...props}
      data-guide={slug || undefined}
      alt={variant === "reader" ? post.imageAlt : ""}
      width={slug ? (thumb ? 320 : 1280) : undefined}
      height={slug ? (thumb ? 272 : 720) : undefined}
      loading={priority ? "eager" : "lazy"}
      fetchpriority={priority ? "high" : "auto"}
      decoding="async"
      sizes={responsive ? sizes[variant] : undefined}
      srcSet={responsive ? `/${slug}-768.webp 768w, ${url} 1280w, /${slug}-1600.webp 1600w` : undefined}
      src={thumb && slug ? `/${slug}-320.webp` : url}
    />
  );
}
