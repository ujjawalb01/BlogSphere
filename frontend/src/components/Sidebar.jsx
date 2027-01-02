import React from "react";
import { NavLink } from "react-router-dom";
import { BiHomeAlt, BiCompass, BiBookmark } from "react-icons/bi";
import GlassBar from "./GlassBar";

export default function Sidebar() {
  return (
    <GlassBar navigation className="desktop-links" label="Main">
      <NavLink to="/"><BiHomeAlt aria-hidden="true" />Home</NavLink>
      <NavLink to="/explore"><BiCompass aria-hidden="true" />Explore</NavLink>
      <NavLink to="/bookmarks"><BiBookmark aria-hidden="true" />Saved</NavLink>
    </GlassBar>
  );
}
