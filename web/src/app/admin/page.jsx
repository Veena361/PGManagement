"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [pending, setPending] = useState([]);
  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [err, setErr] = useState("");

  async function load() {
    setErr("");
    try {
      const p = await api("/admin/properties/pending");
      setPending(p.properties || []);
      const u = await api("/admin/users");
      setUsers(u.users || []);
      const c = await api("/admin/complaints");
      setComplaints(c.complaints || []);
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    if (!loading && user) load();
  }, [loading, user]);

  async function approve(id) {
    await api(`/admin/properties/${id}/approve`, { method: "PATCH" });
    await load();
  }

  if (loading) return <div className="card">Loading…</div>;
  if (!user) return <div className="card">Please <Link href="/login">login</Link>.</div>;
  if (user.role !== "ADMIN") return <div className="card">Admins only.</div>;

  return (
    <div className="grid">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Admin Dashboard</h2>
        {err && <div className="small" style={{ color: "var(--danger)" }}>{err}</div>}
      </div>

      <div className="grid2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Pending Properties</h3>
          <div className="grid">
            {pending.map(p => (
              <div key={p._id} className="card">
                <b>{p.title}</b>
                <div className="muted small">{p.city}, {p.state}</div>
                <div className="muted small">Owner: {p.ownerId?.name} • {p.ownerId?.email}</div>
                <button className="btn" style={{ marginTop: 8 }} onClick={() => approve(p._id)}>Approve</button>
              </div>
            ))}
            {pending.length === 0 && <p className="muted small">No pending properties.</p>}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Users</h3>
          <div className="grid">
            {users.slice(0, 30).map(u => (
              <div key={u._id} className="card">
                <b>{u.name}</b>
                <div className="muted small">{u.email} • {u.role}</div>
              </div>
            ))}
            {users.length === 0 && <p className="muted small">No users found.</p>}
            {users.length > 30 && <p className="muted small">Showing 30 of {users.length}</p>}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Complaints (All)</h3>
        <div className="grid">
          {complaints.map(c => (
            <div key={c._id} className="card">
              <b>{c.subject}</b>
              <div className="muted small">{c.propertyId?.title} • From: {c.tenantId?.name} • Status: {c.status}</div>
              <div className="small">{c.message}</div>
            </div>
          ))}
          {complaints.length === 0 && <p className="muted small">No complaints.</p>}
        </div>
      </div>
    </div>
  );
}
