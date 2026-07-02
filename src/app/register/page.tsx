"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, ApiRequestError } from "@/lib/apiClient";
import { useAuth } from "@/components/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      await refresh();
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setFormError(err.message);
        setFieldErrors(err.errors ?? {});
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-display font-bold mb-6">Create your account</h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input
            id="name"
            className="field"
            value={form.name}
            onChange={update("name")}
            required
            minLength={2}
          />
          {fieldErrors.name?.map((m) => (
            <p key={m} className="text-danger text-xs mt-1">{m}</p>
          ))}
        </div>

        <div>
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="field"
            value={form.email}
            onChange={update("email")}
            required
          />
          {fieldErrors.email?.map((m) => (
            <p key={m} className="text-danger text-xs mt-1">{m}</p>
          ))}
        </div>

        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="field"
            value={form.password}
            onChange={update("password")}
            required
            minLength={8}
          />
          <p className="text-xs text-[#8a8880] mt-1">
            8+ characters, with an uppercase letter, lowercase letter, and a number.
          </p>
          {fieldErrors.password?.map((m) => (
            <p key={m} className="text-danger text-xs mt-1">{m}</p>
          ))}
        </div>

        {formError && <p className="text-danger text-sm">{formError}</p>}

        <button type="submit" disabled={submitting} className="btn btn-primary w-full">
          {submitting ? "Creating account..." : "Sign up"}
        </button>

        <p className="text-sm text-center text-[#5b5a54]">
          Already have an account?{" "}
          <Link href="/login" className="underline">Log in</Link>
        </p>
      </form>
    </div>
  );
}
