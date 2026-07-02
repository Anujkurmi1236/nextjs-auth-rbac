import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Secure REST API + RBAC Demo",
  description: "Next.js API routes with JWT auth, role-based access, and Products CRUD",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen bg-paper text-ink">
        <AuthProvider>
          <Navbar />
          <main className="max-w-5xl mx-auto px-6 py-10">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
