import Link from "next/link";

export default function HomePage() {
  return (
    <div className="max-w-2xl">
      <p className="label">Backend developer intern assignment</p>
      <h1 className="text-3xl font-display font-bold mt-2 mb-4">
        Scalable REST API with Auth &amp; RBAC
      </h1>
      <p className="text-[#3f3e39] leading-relaxed mb-8">
        A single Next.js app where the API routes under{" "}
        <code className="bg-white px-1.5 py-0.5 rounded border border-[#e4e2dc]">
          /api/v1
        </code>{" "}
        act as the backend - JWT auth in httponly cookies, password hashing
        with bcrypt, role-based access (user / admin), and CRUD on a Products
        entity - with this UI as the test client.
      </p>

      <div className="flex gap-3">
        <Link href="/register" className="btn btn-primary">
          Create an account
        </Link>
        <Link href="/login" className="btn btn-ghost">
          Log in
        </Link>
      </div>

      <div className="card p-5 mt-10 text-sm text-[#5b5a54]">
        <p className="mb-1">
          <strong>Note:</strong> the first account you register becomes an{" "}
          <span className="badge badge-admin">admin</span> automatically.
          Every account after that defaults to{" "}
          <span className="badge badge-user">user</span>.
        </p>
        <p>Only admins can delete products - try it with a second account.</p>
      </div>
    </div>
  );
}
