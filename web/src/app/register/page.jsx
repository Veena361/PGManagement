"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("TENANT");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const { refresh } = useAuth();
  const router = useRouter();

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await api("/auth/register", { method: "POST", body: JSON.stringify({ name, email, phone, password, role }) });
      await refresh();
      router.push("/");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h2 style={{ marginTop: 0 }}>Register</h2>
      <form className="grid" onSubmit={onSubmit}>
        <div className="row">
          <input className="input" placeholder="Full name" value={name} onChange={(e)=>setName(e.target.value)} />
          <input className="input" placeholder="Phone (optional)" value={phone} onChange={(e)=>setPhone(e.target.value)} />
        </div>
        <input className="input" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
        <div className="row">
          <select className="select" value={role} onChange={(e)=>setRole(e.target.value)}>
            <option value="TENANT">Tenant</option>
            <option value="OWNER">PG Owner</option>
            <option value="ADMIN">Admin (use only if needed)</option>
          </select>
          <input className="input" placeholder="Password (min 6 chars)" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
        </div>
        <button className="btn" disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
        {err && <div className="small" style={{ color: "var(--danger)" }}>{err}</div>}
      </form>
    </div>
  );
}
