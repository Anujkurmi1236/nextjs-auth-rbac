"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <header className="border-b border-[#e4e2dc] bg-white">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-display text-sm font-bold tracking-tight">
          nextjs-auth-rbac
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {!loading && user && (
            <>
              <Link href="/dashboard" className="hover:underline">
                Dashboard
              </Link>
              <Link href="/dashboard/products" className="hover:underline">
                Products
              </Link>
              <span className={`badge ${user.role === "admin" ? "badge-admin" : "badge-user"}`}>
                {user.role}
              </span>
              <button onClick={handleLogout} className="btn btn-ghost">
                Log out
              </button>
            </>
          )}

          {!loading && !user && (
            <>
              <Link href="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link href="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
