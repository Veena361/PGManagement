"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

export default function TenantPage() {
  const { user, loading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [err, setErr] = useState("");

  const [paymentBookingId, setPaymentBookingId] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMonth, setPaymentMonth] = useState("");

  const [complaintPropertyId, setComplaintPropertyId] = useState("");
  const [complaintBookingId, setComplaintBookingId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setErr("");
    try {
      const b = await api("/bookings/mine");
      setBookings(b.bookings || []);
      const p = await api("/payments/mine");
      setPayments(p.payments || []);
      const c = await api("/complaints/mine");
      setComplaints(c.complaints || []);

      setPaymentBookingId((b.bookings || [])[0]?._id || "");
      setComplaintBookingId((b.bookings || [])[0]?._id || "");
      setComplaintPropertyId((b.bookings || [])[0]?.propertyId?._id || "");
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    if (!loading && user) load();
  }, [loading, user]);

  async function cancel(id) {
    await api(`/bookings/${id}/cancel`, { method: "POST" });
    await load();
  }

  async function addPayment() {
    await api("/payments", {
      method: "POST",
      body: JSON.stringify({ bookingId: paymentBookingId, amount: Number(paymentAmount), month: paymentMonth }),
    });
    setPaymentAmount("");
    setPaymentMonth("");
    await load();
  }

  async function addComplaint() {
    await api("/complaints", {
      method: "POST",
      body: JSON.stringify({ propertyId: complaintPropertyId, bookingId: complaintBookingId || undefined, subject, message }),
    });
    setSubject("");
    setMessage("");
    await load();
  }

  if (loading) return <div className="card">Loading…</div>;
  if (!user) return <div className="card">Please <Link href="/login">login</Link>.</div>;
  if (user.role !== "TENANT" && user.role !== "ADMIN") return <div className="card">Only Tenant can access this page.</div>;

  return (
    <div className="grid">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>My Bookings</h2>
        {err && <div className="small" style={{ color: "var(--danger)" }}>{err}</div>}
        {bookings.length === 0 ? (
          <p className="muted">No bookings yet.</p>
        ) : (
          <div className="grid">
            {bookings.map(b => (
              <div key={b._id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <b>{b.propertyId?.title}</b>
                    <div className="muted small">{b.propertyId?.city}, {b.propertyId?.state}</div>
                    <div className="muted small">Room: {b.roomId?.type} • ₹{b.roomId?.pricePerMonth}/mo</div>
                  </div>
                  <div className="muted small">
                    Status: <b>{b.status}</b><br />
                    Total: <b>₹{b.total}</b>
                  </div>
                </div>
                {b.status === "CONFIRMED" && <button className="btn btnDanger" style={{ marginTop: 10 }} onClick={() => cancel(b._id)}>Cancel</button>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Payments</h3>
          <div className="grid">
            <select className="select" value={paymentBookingId} onChange={(e)=>setPaymentBookingId(e.target.value)} disabled={!bookings.length}>
              {bookings.map(b => <option key={b._id} value={b._id}>{b.propertyId?.title} • {b.roomId?.type}</option>)}
            </select>
            <div className="row">
              <input className="input" placeholder="Month (YYYY-MM)" value={paymentMonth} onChange={(e)=>setPaymentMonth(e.target.value)} />
              <input className="input" placeholder="Amount" value={paymentAmount} onChange={(e)=>setPaymentAmount(e.target.value)} />
            </div>
            <button className="btn" onClick={addPayment} disabled={!paymentBookingId || !paymentMonth || !paymentAmount}>Add Payment</button>
          </div>
          <div className="hr" />
          <div className="grid">
            {payments.map(p => (
              <div key={p._id} className="card">
                <b>{p.propertyId?.title}</b>
                <div className="muted small">Month: {p.month} • Amount: ₹{p.amount} • {p.status}</div>
              </div>
            ))}
            {payments.length === 0 && <p className="muted small">No payments yet.</p>}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Complaints</h3>
          <div className="grid">
            <select className="select" value={complaintBookingId} onChange={(e)=> {
              const v = e.target.value;
              setComplaintBookingId(v);
              const b = bookings.find(x => x._id === v);
              setComplaintPropertyId(b?.propertyId?._id || complaintPropertyId);
            }} disabled={!bookings.length}>
              <option value="">(optional) Link a booking</option>
              {bookings.map(b => <option key={b._id} value={b._id}>{b.propertyId?.title} • {b.roomId?.type}</option>)}
            </select>
            <input className="input" placeholder="Subject" value={subject} onChange={(e)=>setSubject(e.target.value)} />
            <textarea className="textarea" placeholder="Message" value={message} onChange={(e)=>setMessage(e.target.value)} />
            <button className="btn" onClick={addComplaint} disabled={!complaintPropertyId || !subject || !message}>Submit Complaint</button>
          </div>
          <div className="hr" />
          <div className="grid">
            {complaints.map(c => (
              <div key={c._id} className="card">
                <b>{c.subject}</b>
                <div className="muted small">{c.propertyId?.title} • Status: {c.status}</div>
                <div className="small">{c.message}</div>
              </div>
            ))}
            {complaints.length === 0 && <p className="muted small">No complaints yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
