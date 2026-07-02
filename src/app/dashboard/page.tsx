"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return <p className="text-[#8a8880]">Loading...</p>;
  }

  return (
    <div>
      <p className="label">Dashboard</p>
      <h1 className="text-2xl font-display font-bold mt-1 mb-6">
        Welcome, {user.name}
      </h1>

      <div className="card p-6 max-w-md space-y-3">
        <Row label="Email" value={user.email} />
        <Row
          label="Role"
          value={
            <span className={`badge ${user.role === "admin" ? "badge-admin" : "badge-user"}`}>
              {user.role}
            </span>
          }
        />
        <Row label="User ID" value={<code className="text-xs">{user.id}</code>} />
      </div>

      <div className="mt-6">
        <Link href="/dashboard/products" className="btn btn-primary">
          Go to Products
        </Link>
      </div>

      {user.role !== "admin" && (
        <p className="text-sm text-[#8a8880] mt-4">
          You&apos;re signed in as a regular user - you can create and edit
          your own products, but only admins can delete products.
        </p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-[#8a8880]">{label}</span>
      <span>{value}</span>
    </div>
  );
}
