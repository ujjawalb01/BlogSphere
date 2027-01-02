import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  return (
    <nav className="desktop-links glass" aria-label="Main">
      <NavLink to="/">Home</NavLink>
      <NavLink to="/explore">Explore</NavLink>
      <NavLink to="/bookmarks">Saved</NavLink>
    </nav>
  );
}
