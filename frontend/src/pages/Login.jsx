import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { BiLogInCircle, BiLockAlt, BiUser, BiArrowBack } from "react-icons/bi";
import API from "../api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();
  const { state } = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await API.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate(state?.write ? "/create" : "/", { replace: true });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center py-4 sm:py-6 page-fade-in">
      <div className="auth-panel glass">



        {/* Form Column */}
        <section className="p-6 sm:p-10">
          <div className="mb-6">
            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[var(--ink)] mb-1.5">
              Sign in
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              {state?.write ? "Sign in to open the editor." : "Access your reading list, stories and messages."}
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
              {errorMsg}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-xs text-[var(--ink-secondary)] mb-1.5">
                Email or username
              </label>
              <input id="username" autoComplete="username"
                type="text"
                required
                placeholder="you@example.com or @username"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="editorial-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="current-password" className="text-xs text-[var(--ink-secondary)]">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-[var(--accent)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input id="current-password" autoComplete="current-password"
                type="password"
                required
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="editorial-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary-editorial w-full py-3 text-sm mt-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <BiLogInCircle size={18} />
                  Sign in
                </span>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-[var(--ink-muted)]">
            Don’t have an account?{" "}
            <Link to="/register" state={state} className="font-semibold text-[var(--accent)] hover:underline">
              Create an account
            </Link>
          </p>
        </section>

      </div>
    </div>
  );
}
