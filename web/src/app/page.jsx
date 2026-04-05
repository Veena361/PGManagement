import PropertiesList from "@/components/PropertiesList";

export default function HomePage() {
  return (
    <div className="grid">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Find Paying Guest (PG) rooms</h2>
        <p className="muted">Search properties, view availability, and book rooms. Minimal UI, full functionality.</p>
      </div>
      <PropertiesList />
    </div>
  );
}
