"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function PropertyDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const [roomId, setRoomId] = useState("");
  const [checkInDate, setCheckInDate] = useState("");
  const [months, setMonths] = useState("");
  const [bookingMsg, setBookingMsg] = useState("");

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const d = await api(`/properties/${id}`);
      setData(d);
      setRoomId(d.rooms?.[0]?._id || "");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function book() {
    setBookingMsg("");
    try {
      if (!user) return router.push("/login");
      if (user.role !== "TENANT" && user.role !== "ADMIN") throw new Error("Only TENANT can book");
      await api("/bookings", {
  method: "POST",
  body: JSON.stringify({
    roomId,
    checkInDate,
    months: Number(months || 1), // fallback
  }),
});
      setBookingMsg("Booked! Check 'My Bookings'.");
      await load();
    } catch (e) {
      setBookingMsg(e.message);
    }
  }

  if (loading) return <div className="card">Loading…</div>;
  if (err) return <div className="card" style={{ color: "var(--danger)" }}>{err}</div>;

  const { property, rooms } = data;

  return (
    <div className="grid">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{property.title}</h2>
        <div className="muted">{property.addressLine}, {property.city}, {property.state} {property.pincode ? `- ${property.pincode}` : ""}</div>
        {property.description && <p className="small">{property.description}</p>}

        <div className="hr" />

        <div className="grid2">
          <div>
            <h4 style={{ marginTop: 0 }}>Amenities</h4>
            <div className="small muted" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(property.amenities || []).length ? property.amenities.map(a => <span key={a} className="badge">{a}</span>) : <span className="muted">—</span>}
            </div>
            <div className="hr" />
            <h4 style={{ marginTop: 0 }}>Food Options</h4>
            <div className="small muted" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(property.foodOptions || []).length ? property.foodOptions.map(a => <span key={a} className="badge">{a}</span>) : <span className="muted">—</span>}
            </div>
            <div className="hr" />
            <h4 style={{ marginTop: 0 }}>Rules</h4>
            <ul className="small muted" style={{ marginTop: 0 }}>
              {(property.rules || []).length ? property.rules.map(r => <li key={r}>{r}</li>) : <li>—</li>}
            </ul>
          </div>

          <div>
            <h4 style={{ marginTop: 0 }}>Rooms</h4>
            {rooms.length === 0 ? (
              <p className="muted small">No rooms added yet.</p>
            ) : (
              <div className="grid">
                {rooms.map(r => (
                  <div key={r._id} className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                      <div><b>{r.type}</b></div>
                      <div className="muted small">₹{r.pricePerMonth}/mo</div>
                    </div>
                    <div className="muted small">Beds: {r.availableBeds}/{r.totalBeds}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="hr" />
            <h4 style={{ marginTop: 0 }}>Book (Tenant)</h4>
            <div className="grid">
              <select className="select" value={roomId} onChange={(e)=>setRoomId(e.target.value)} disabled={!rooms.length}>
                {rooms.map(r => <option key={r._id} value={r._id}>{r.type} • ₹{r.pricePerMonth}/mo • {r.availableBeds} beds</option>)}
              </select>
              <input
  className="input"
  type="date"
  value={checkInDate}
  min={new Date().toISOString().split("T")[0]} // prevents past dates
  onChange={(e) => setCheckInDate(e.target.value)}
/>
              <input
  className="input"
  type="number"
  placeholder="Enter months (1-24)"
  min="1"
  max="24"
  value={months}
  onChange={(e) => setMonths(e.target.value)}
/>
              <button className="btn" onClick={book} disabled={!rooms.length}>Book</button>
              {bookingMsg && <div className="small muted" style={{ color: bookingMsg.includes("Booked") ? "var(--accent)" : "var(--danger)" }}>{bookingMsg}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
