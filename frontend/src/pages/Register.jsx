import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { BiUserPlus, BiArrowBack } from "react-icons/bi";
import API from "../api";

export default function Register() {
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();
  const { state } = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { data } = await API.post("/auth/register", form);
      if (!data.token || !data.user) throw new Error("Missing session");
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate(state?.write ? "/create" : "/", { replace: true });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center py-4 sm:py-6 page-fade-in">
      <div className="auth-panel glass">

        {/* Form Column */}
        <section className="p-6 sm:p-10 order-2 md:order-1">
          <div className="mb-6">

            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[var(--ink)] mb-1">
              Create an account
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Publish stories, follow writers and save articles.
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
              {errorMsg}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-xs text-[var(--ink-secondary)] mb-1.5">
                  Full name
                </label>
                <input id="name" autoComplete="name"
                  type="text"
                  required
                  placeholder="Aarav Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="editorial-input"
                />
              </div>

              <div>
                <label htmlFor="username" className="block text-xs text-[var(--ink-secondary)] mb-1.5">
                  Username
                </label>
                <input id="username" autoComplete="username"
                  type="text"
                  required
                  placeholder="aarav"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="editorial-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-xs text-[var(--ink-secondary)] mb-1.5">
                Email address
              </label>
              <input id="email" autoComplete="email"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="editorial-input"
              />
            </div>

            <div>
              <label htmlFor="new-password" className="block text-xs text-[var(--ink-secondary)] mb-1.5">
                Password
              </label>
              <input id="new-password" autoComplete="new-password"
                type="password"
                required
                placeholder="Choose a secure password"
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
                <span>Creating your account...</span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <BiUserPlus size={18} />
                  Create account
                </span>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-[var(--ink-muted)]">
            Already have an account?{" "}
            <Link to="/login" state={state} className="font-semibold text-[var(--accent)] hover:underline">
              Sign in
            </Link>
          </p>
        </section>



      </div>
    </div>
  );
}
