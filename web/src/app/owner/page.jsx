"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

export default function OwnerPage() {
  const { user, loading } = useAuth();
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [err, setErr] = useState("");

  // property form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [amenities, setAmenities] = useState("");
  const [foodOptions, setFoodOptions] = useState("");
  const [rules, setRules] = useState("");

  // room form
  const [roomPropertyId, setRoomPropertyId] = useState("");
  const [roomType, setRoomType] = useState("SINGLE");
  const [totalBeds, setTotalBeds] = useState(1);
  const [pricePerMonth, setPricePerMonth] = useState("");

  async function load() {
    setErr("");
    try {
      const p = await api("/properties/mine");
      setProperties(p.properties || []);
      setRoomPropertyId((p.properties || [])[0]?._id || "");
      const b = await api("/bookings/owner");
      setBookings(b.bookings || []);
      const c = await api("/complaints/owner");
      setComplaints(c.complaints || []);
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    if (!loading && user) load();
  }, [loading, user]);

  async function createProperty() {
    const payload = {
      title, description, addressLine, city, state, pincode,
      amenities: splitList(amenities),
      foodOptions: splitList(foodOptions),
      rules: splitList(rules),
      images: [],
    };
    await api("/properties", { method: "POST", body: JSON.stringify(payload) });
    setTitle(""); setDescription(""); setAddressLine(""); setCity(""); setState(""); setPincode("");
    setAmenities(""); setFoodOptions(""); setRules("");
    await load();
  }

  async function createRoom() {
    await api("/rooms", { method: "POST", body: JSON.stringify({
      propertyId: roomPropertyId,
      type: roomType,
      totalBeds: Number(totalBeds),
      pricePerMonth: Number(pricePerMonth),
    }) });
    setPricePerMonth("");
    await load();
  }

  function splitList(s) {
    return String(s).split(",").map(x => x.trim()).filter(Boolean);
  }

  if (loading) return <div className="card">Loading…</div>;
  if (!user) return <div className="card">Please <Link href="/login">login</Link>.</div>;
  if (user.role !== "OWNER" && user.role !== "ADMIN") return <div className="card">Only Owner can access this page.</div>;

  return (
    <div className="grid">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Owner Dashboard</h2>
        <p className="muted small">New properties are created as <b>PENDING</b> until Admin approves.</p>
        {err && <div className="small" style={{ color: "var(--danger)" }}>{err}</div>}
      </div>

      <div className="grid2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Create Property</h3>
          <div className="grid">
            <input className="input" placeholder="Title" value={title} onChange={(e)=>setTitle(e.target.value)} />
            <textarea className="textarea" placeholder="Description (optional)" value={description} onChange={(e)=>setDescription(e.target.value)} />
            <input className="input" placeholder="Address line" value={addressLine} onChange={(e)=>setAddressLine(e.target.value)} />
            <div className="row">
              <input className="input" placeholder="City" value={city} onChange={(e)=>setCity(e.target.value)} />
              <input className="input" placeholder="State" value={state} onChange={(e)=>setState(e.target.value)} />
            </div>
            <input className="input" placeholder="Pincode (optional)" value={pincode} onChange={(e)=>setPincode(e.target.value)} />
            <input className="input" placeholder="Amenities (comma separated)" value={amenities} onChange={(e)=>setAmenities(e.target.value)} />
            <input className="input" placeholder="Food options (comma separated)" value={foodOptions} onChange={(e)=>setFoodOptions(e.target.value)} />
            <input className="input" placeholder="Rules (comma separated)" value={rules} onChange={(e)=>setRules(e.target.value)} />
            <button className="btn" onClick={createProperty} disabled={!title || !addressLine || !city || !state}>Create</button>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Add Room</h3>
          <div className="grid">
            <select className="select" value={roomPropertyId} onChange={(e)=>setRoomPropertyId(e.target.value)} disabled={!properties.length}>
              {properties.map(p => <option key={p._id} value={p._id}>{p.title} • {p.status}</option>)}
            </select>
            <div className="row">
              <select className="select" value={roomType} onChange={(e)=>setRoomType(e.target.value)}>
                <option value="SINGLE">Single</option>
                <option value="DOUBLE">Double</option>
                <option value="TRIPLE">Triple</option>
              </select>
              <input className="input" type="number" min="1" value={totalBeds} onChange={(e)=>setTotalBeds(e.target.value)} />
            </div>
            <input className="input" placeholder="Price per month" value={pricePerMonth} onChange={(e)=>setPricePerMonth(e.target.value)} />
            <button className="btn" onClick={createRoom} disabled={!roomPropertyId || !pricePerMonth}>Add Room</button>
          </div>

          <div className="hr" />
          <h4 style={{ marginTop: 0 }}>My Properties</h4>
          <div className="grid">
            {properties.map(p => (
              <div key={p._id} className="card">
                <b>{p.title}</b>
                <div className="muted small">{p.city}, {p.state} • Status: <b>{p.status}</b></div>
                <div style={{ marginTop: 8 }}>
                  <Link className="btn" href={`/properties/${p._id}`}>Open</Link>
                </div>
              </div>
            ))}
            {properties.length === 0 && <p className="muted small">No properties yet.</p>}
          </div>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Bookings for my properties</h3>
          <div className="grid">
            {bookings.map(b => (
              <div key={b._id} className="card">
                <b>{b.propertyId?.title}</b>
                <div className="muted small">Tenant: {b.tenantId?.name} • {b.tenantId?.email}</div>
                <div className="muted small">Room: {b.roomId?.type} • ₹{b.roomId?.pricePerMonth}/mo</div>
                <div className="muted small">Status: {b.status} • Total: ₹{b.total}</div>
              </div>
            ))}
            {bookings.length === 0 && <p className="muted small">No bookings yet.</p>}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Complaints</h3>
          <div className="grid">
            {complaints.map(c => (
              <div key={c._id} className="card">
                <b>{c.subject}</b>
                <div className="muted small">{c.propertyId?.title} • From: {c.tenantId?.name} • Status: {c.status}</div>
                <div className="small">{c.message}</div>
              </div>
            ))}
            {complaints.length === 0 && <p className="muted small">No complaints yet.</p>}
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>Owners/Admin can update complaint status via API:
            <code style={{ marginLeft: 6 }}>PATCH /complaints/:id/status</code>
          </p>
        </div>
      </div>
    </div>
  );
}
