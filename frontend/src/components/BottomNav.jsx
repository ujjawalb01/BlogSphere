import GlassBar from "./GlassBar";
import React from "react";
import { NavLink } from "react-router-dom";
import { BiHomeAlt, BiCompass, BiEdit, BiMessageRoundedDots, BiUser, BiBookmark } from "react-icons/bi";

export default function BottomNav() {
  const signedIn = Boolean(localStorage.getItem("token"));
  const items = [
    ["/", "Home", BiHomeAlt],
    ["/explore", "Explore", BiCompass],
    ["/create", "Write", BiEdit],
    signedIn ? ["/messenger", "Messages", BiMessageRoundedDots] : ["/bookmarks", "Saved", BiBookmark],
    signedIn ? ["/profile", "Profile", BiUser] : ["/login", "Sign in", BiUser],
  ];
  return (
    <GlassBar navigation className="mobile-dock" label="Mobile">
      {items.map(([to, name, Icon]) => (
        <NavLink to={to} key={to} aria-label={name}>
          <Icon aria-hidden="true" size={21} />{name}
        </NavLink>
      ))}
    </GlassBar>
  );
}
