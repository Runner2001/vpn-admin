import React, { useState } from "react";
import { Wifi } from "lucide-react";
import { Button } from "../ui/Button";
import { api, type AuthUser } from "../../services/api";
import { isFirebaseConfigured } from "../../lib/firebase";

/**
 * Firebase Email/Password sign-in screen shown when no admin session is active.
 */
export function LoginScreen({ onLoginSuccess }: { onLoginSuccess: (user: AuthUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await api.login(email, password);
      onLoginSuccess(data.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-7 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-[var(--color-action-primary-default)] text-white p-2.5 rounded-xl">
            <Wifi size={22} />
          </div>
          <div>
            <h1 className="font-bold text-xl text-slate-800">VPN Admin Login</h1>
            <p className="text-xs text-gray-500">Sign in to manage subscriptions & keys</p>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
            Firebase is not configured yet. Paste your web-app config into{" "}
            <code className="font-mono">src/firebaseConfig.ts</code> (see the README).
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={submitting}
            className="w-full"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </div>
    </div>
  );
}
