"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

export default function PropertiesList() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [roomType, setRoomType] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [amenities, setAmenities] = useState("");

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (city.trim()) p.set("city", city.trim());
    if (roomType) p.set("roomType", roomType);
    if (minPrice) p.set("minPrice", minPrice);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (amenities.trim()) p.set("amenities", amenities.trim());
    return p.toString();
  }, [q, city, roomType, minPrice, maxPrice, amenities]);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const data = await api(`/properties?${query}`);
      setItems(data.properties || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []); // initial
  // manual search button for simplicity

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Search</h3>
      <div className="grid">
        <div className="row">
          <input className="input" placeholder="Search (name / city / description)" value={q} onChange={(e)=>setQ(e.target.value)} />
          <input className="input" placeholder="City (optional)" value={city} onChange={(e)=>setCity(e.target.value)} />
        </div>
        <div className="row">
          <select className="select" value={roomType} onChange={(e)=>setRoomType(e.target.value)}>
            <option value="">Any room type</option>
            <option value="SINGLE">Single</option>
            <option value="DOUBLE">Double</option>
            <option value="TRIPLE">Triple</option>
          </select>
          <input className="input" placeholder="Amenities (comma separated, e.g. WiFi,Food)" value={amenities} onChange={(e)=>setAmenities(e.target.value)} />
        </div>
        <div className="row">
          <input className="input" placeholder="Min price/month" value={minPrice} onChange={(e)=>setMinPrice(e.target.value)} />
          <input className="input" placeholder="Max price/month" value={maxPrice} onChange={(e)=>setMaxPrice(e.target.value)} />
        </div>
        <div>
          <button className="btn" onClick={load}>Search</button>
          {loading && <span className="muted small" style={{ marginLeft: 10 }}>Loading…</span>}
          {err && <div className="muted small" style={{ marginTop: 8, color: "var(--danger)" }}>{err}</div>}
        </div>
      </div>

      <div className="hr" />

      <div className="grid">
        {items.length === 0 && !loading ? (
          <p className="muted">No properties found.</p>
        ) : (
          items.map(p => (
            <div key={p._id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{p.title}</div>
                  <div className="muted small">{p.city}, {p.state}</div>
                </div>
                <div className="muted small">
                  {p.minPricePerMonth !== null ? <>From <b>₹{p.minPricePerMonth}</b>/mo</> : "No rooms yet"} • Beds: <b>{p.availableBeds ?? 0}</b>
                </div>
              </div>
              <div className="hr" />
              <div className="small muted" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {(p.amenities || []).slice(0, 6).map(a => <span key={a} className="badge">{a}</span>)}
              </div>
              <div style={{ marginTop: 10 }}>
                <Link className="btn" href={`/properties/${p._id}`}>View</Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
