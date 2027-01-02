import React, { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BiX } from "react-icons/bi";

export default function WriteGate() {
  const dialog = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog className="write-gate glass" ref={dialog} aria-labelledby="write-title"
      onCancel={() => navigate("/", { replace: true })}>
      <Link className="close-gate" aria-label="Close" to="/" replace><BiX size={24} /></Link>
      <img src="/fold.svg" width="40" alt="" />
      <h1 id="write-title">Write on BlogSphere</h1>
      <p>Sign in or create an account to open the editor and publish under your name.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/login" replace state={{ write: true }} className="btn-primary-editorial">Sign in</Link>
        <Link to="/register" replace state={{ write: true }} className="btn-secondary-editorial">Create account</Link>
      </div>
    </dialog>
  );
}
