"use client";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";
import { usePathname, useRouter } from "next/navigation";

export default function Nav() {
  const { user, refresh, loading } = useAuth();
//   console.log("user", user)
  const router = useRouter();
  const pathname = usePathname();

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    await refresh();
    router.push("/login");
  }

  return (
    <header className="nav">
      <div className="navInner">
        <div className="navLinks">
          <Link href="/" style={{ fontWeight: 700 }}>PG</Link>
          <Link href="/">Properties</Link>
          {!loading && user?.role === "TENANT" && <Link href="/tenant">My Bookings</Link>}
          {!loading && user?.role === "OWNER" && <Link href="/owner">Owner</Link>}
          {!loading && user?.role === "ADMIN" && <Link href="/admin">Admin</Link>}
        </div>

        <div className="navLinks">
          {!loading && user ? (
            <>
              <span className="badge">{user.name} • {user.role}</span>
              <button className="btn btnDanger" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              {pathname !== "/login" && <Link href="/login" className="btn">Login</Link>}
              {pathname !== "/register" && <Link href="/register" className="btn">Register</Link>}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
