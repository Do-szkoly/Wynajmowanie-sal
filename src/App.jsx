import { useState, useEffect, useCallback } from "react";

const ROOMS = [
  { id: 1, name: "Sala 101", type: "Lekcyjna", capacity: 30, gridPos: { col: 1, row: 1 } },
  { id: 2, name: "Sala 102", type: "Lekcyjna", capacity: 28, gridPos: { col: 2, row: 1 } },
  { id: 3, name: "Sala 103", type: "Komputerowa", capacity: 20, gridPos: { col: 3, row: 1 } },
  { id: 4, name: "Sala 104", type: "Językowa", capacity: 24, gridPos: { col: 4, row: 1 } },
  { id: 5, name: "Sala 105", type: "Artystyczna", capacity: 22, gridPos: { col: 5, row: 1 } },
  { id: 6, name: "Sala 201", type: "Lekcyjna", capacity: 32, gridPos: { col: 1, row: 3 } },
  { id: 7, name: "Sala 202", type: "Komputerowa", capacity: 18, gridPos: { col: 2, row: 3 } },
  { id: 8, name: "Sala 203", type: "Naukowa", capacity: 26, gridPos: { col: 3, row: 3 } },
  { id: 9, name: "Sala 204", type: "Muzyczna", capacity: 20, gridPos: { col: 4, row: 3 } },
  { id: 10, name: "Sala 205", type: "Sportowa", capacity: 40, gridPos: { col: 5, row: 3 } },
];

const TYPE_ICONS = {
  Lekcyjna: "📚",
  Komputerowa: "💻",
  Językowa: "🌍",
  Artystyczna: "🎨",
  Naukowa: "🔬",
  Muzyczna: "🎵",
  Sportowa: "⚽",
};

const HOURS = Array.from({ length: 24 }, (_, i) => i + 1);

let nextId = 1;

export default function App() {
  const [reservations, setReservations] = useState({});
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", date: "", start: 8, end: 9, purpose: "" });
  const [error, setError] = useState("");
  const [filterDate, setFilterDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getRoomReservations = useCallback((roomId) => {
    return (reservations[roomId] || []).sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.start - b.start;
    });
  }, [reservations]);

  const isRoomBusy = useCallback((roomId) => {
    const today = new Date().toISOString().split("T")[0];
    const now = new Date().getHours() + 1;
    return (reservations[roomId] || []).some(r => r.date === today && r.start <= now && r.end > now);
  }, [reservations]);

  const hasCollision = (roomId, date, start, end, excludeId = null) => {
    return (reservations[roomId] || []).some(r => {
      if (r.id === excludeId) return false;
      if (r.date !== date) return false;
      return start < r.end && end > r.start;
    });
  };

  const handleAddReservation = () => {
    const { name, date, start, end, purpose } = form;
    if (!name.trim() || !date || !purpose.trim()) { setError("Wypełnij wszystkie pola."); return; }
    if (end <= start) { setError("Godzina końca musi być późniejsza niż start."); return; }
    if (hasCollision(selectedRoom.id, date, Number(start), Number(end))) {
      setError("Ta sala jest już zajęta w wybranym terminie."); return;
    }
    const newRes = { id: nextId++, name: name.trim(), date, start: Number(start), end: Number(end), purpose: purpose.trim() };
    setReservations(prev => ({
      ...prev,
      [selectedRoom.id]: [...(prev[selectedRoom.id] || []), newRes]
    }));
    setForm({ name: "", date: "", start: 8, end: 9, purpose: "" });
    setError("");
    setShowForm(false);
    showToast("Rezerwacja dodana!");
  };

  const handleDelete = (roomId, resId) => {
    setReservations(prev => ({
      ...prev,
      [roomId]: (prev[roomId] || []).filter(r => r.id !== resId)
    }));
    showToast("Rezerwacja usunięta.", "danger");
  };

  const filteredRes = selectedRoom
    ? getRoomReservations(selectedRoom.id).filter(r => !filterDate || r.date === filterDate)
    : [];

  return (
    <div style={{ minHeight: "100vh", background: "#0f1117", color: "#e8eaf6", fontFamily: "'Sora', 'Segoe UI', sans-serif", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #1a1d2e; } ::-webkit-scrollbar-thumb { background: #3a3f6e; border-radius: 3px; }
        .room-cell { cursor: pointer; border-radius: 12px; padding: 14px 10px; display: flex; flex-direction: column; gap: 6px; border: 1.5px solid transparent; transition: all 0.2s ease; position: relative; overflow: hidden; }
        .room-cell:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
        .room-cell.free { background: linear-gradient(135deg, #0d2e1a, #133d22); border-color: #1e6b35; }
        .room-cell.free:hover { border-color: #2ea84f; box-shadow: 0 8px 24px rgba(30,107,53,0.3); }
        .room-cell.busy { background: linear-gradient(135deg, #2e0d0d, #3d1313); border-color: #6b1e1e; }
        .room-cell.busy:hover { border-color: #e24b4a; box-shadow: 0 8px 24px rgba(107,30,30,0.3); }
        .room-cell.selected { outline: 2px solid #5b70f0; outline-offset: 2px; }
        .corridor-cell { background: #1a1d2e; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #4a5080; font-size: 11px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase; border: 1px dashed #2a2e50; }
        .entrance-cell { background: linear-gradient(135deg, #0d1a3d, #1a2a6b); border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; border: 1.5px solid #2a4ab0; cursor: default; }
        .btn { border: none; border-radius: 8px; padding: 8px 16px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: inherit; }
        .btn-primary { background: #4a5cf0; color: white; } .btn-primary:hover { background: #5b6ef5; transform: translateY(-1px); }
        .btn-danger { background: #3d1313; color: #f09595; border: 1px solid #6b1e1e; } .btn-danger:hover { background: #4d1818; }
        .btn-ghost { background: transparent; color: #8890cc; border: 1px solid #2a2e50; } .btn-ghost:hover { background: #1a1d2e; color: #e8eaf6; }
        .form-input { background: #1a1d2e; border: 1px solid #2a2e50; border-radius: 8px; padding: 8px 12px; color: #e8eaf6; font-family: inherit; font-size: 13px; width: 100%; outline: none; transition: border-color 0.15s; }
        .form-input:focus { border-color: #4a5cf0; } .form-input option { background: #1a1d2e; }
        .res-card { background: #1a1d2e; border: 1px solid #2a2e50; border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; transition: border-color 0.15s; }
        .res-card:hover { border-color: #3a3f6e; }
        .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 20px; font-size: 11px; font-weight: 500; }
        .badge-free { background: #0d2e1a; color: #2ea84f; }
        .badge-busy { background: #2e0d0d; color: #e24b4a; }
        .badge-type { background: #1a1d2e; color: #8890cc; border: 1px solid #2a2e50; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
        .dot-free { background: #2ea84f; box-shadow: 0 0 6px #2ea84f; }
        .dot-busy { background: #e24b4a; box-shadow: 0 0 6px #e24b4a; }
        .panel { background: #13151f; border-left: 1px solid #2a2e50; overflow-y: auto; }
        .toast { position: fixed; bottom: 24px; right: 24px; padding: 12px 20px; border-radius: 10px; font-size: 13px; font-weight: 500; z-index: 9999; animation: slideUp 0.3s ease; }
        .toast-success { background: #0d2e1a; color: #2ea84f; border: 1px solid #1e6b35; }
        .toast-danger { background: #2e0d0d; color: #f09595; border: 1px solid #6b1e1e; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .section-header { font-size: 11px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; color: #4a5080; margin-bottom: 8px; }
        .close-btn { background: #1a1d2e; border: 1px solid #2a2e50; border-radius: 8px; color: #8890cc; cursor: pointer; padding: 6px 10px; font-size: 16px; line-height: 1; transition: all 0.15s; }
        .close-btn:hover { background: #2a2e50; color: #e8eaf6; }
      `}</style>

      {/* Header */}
      <div style={{ background: "#13151f", borderBottom: "1px solid #2a2e50", padding: "14px 24px", display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
        <div style={{ width: 36, height: 36, background: "#4a5cf0", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏫</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#e8eaf6" }}>Rezerwacje</div>
          <div style={{ fontSize: 12, color: "#4a5080" }}>System rezerwacji sal szkolnych</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, background: "#2ea84f", borderRadius: "50%", boxShadow: "0 0 6px #2ea84f" }} />
          <span style={{ fontSize: 12, color: "#4a5080" }}>Online</span>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* Building map */}
        <div style={{ flex: 1, padding: 24, overflow: "auto" }}>
          <div style={{ marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 18, color: "#e8eaf6" }}>Plan budynku</div>
              <div style={{ fontSize: 13, color: "#4a5080", marginTop: 2 }}>Kliknij salę, aby zobaczyć szczegóły i zarządzać rezerwacjami</div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#4a5080" }}>
                <span className="status-dot dot-free" />wolna
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#4a5080" }}>
                <span className="status-dot dot-busy" />zajęta
              </div>
            </div>
          </div>

          {/* Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
            gridTemplateRows: "repeat(3, 1fr)",
            gap: 12,
            maxWidth: 720,
          }}>
            {/* Row 1: top rooms */}
            {ROOMS.filter(r => r.gridPos.row === 1).sort((a, b) => a.gridPos.col - b.gridPos.col).map(room => {
              const busy = isRoomBusy(room.id);
              const resCount = (reservations[room.id] || []).length;
              return (
                <div
                  key={room.id}
                  className={`room-cell ${busy ? "busy" : "free"} ${selectedRoom?.id === room.id ? "selected" : ""}`}
                  onClick={() => { setSelectedRoom(room); setShowForm(false); setError(""); }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span style={{ fontSize: 18 }}>{TYPE_ICONS[room.type]}</span>
                    <span className={`status-dot ${busy ? "dot-busy" : "dot-free"}`} style={{ marginTop: 4 }} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "#e8eaf6", marginTop: 2 }}>{room.name}</div>
                  <div style={{ fontSize: 11, color: "#8890cc" }}>{room.type}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                    <span style={{ fontSize: 11, color: "#4a5080" }}>👥 {room.capacity}</span>
                    {resCount > 0 && <span style={{ fontSize: 10, background: "#1a1d2e", color: "#8890cc", padding: "2px 6px", borderRadius: 10, border: "1px solid #2a2e50" }}>{resCount} rez.</span>}
                  </div>
                </div>
              );
            })}

            {/* Row 2: corridor */}
            <div className="corridor-cell" style={{ gridColumn: "1 / -1"}}>
              ← Korytarz Główny →
            </div>

            {/* Row 3: bottom rooms + entrance */}
            {ROOMS.filter(r => r.gridPos.row === 3).sort((a, b) => a.gridPos.col - b.gridPos.col).map((room, idx) => {
              const busy = isRoomBusy(room.id);
              const resCount = (reservations[room.id] || []).length;
              return (
                <div
                  key={room.id}
                  className={`room-cell ${busy ? "busy" : "free"} ${selectedRoom?.id === room.id ? "selected" : ""}`}
                  onClick={() => { setSelectedRoom(room); setShowForm(false); setError(""); }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span style={{ fontSize: 18 }}>{TYPE_ICONS[room.type]}</span>
                    <span className={`status-dot ${busy ? "dot-busy" : "dot-free"}`} style={{ marginTop: 4 }} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "#e8eaf6", marginTop: 2 }}>{room.name}</div>
                  <div style={{ fontSize: 11, color: "#8890cc" }}>{room.type}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                    <span style={{ fontSize: 11, color: "#4a5080" }}>👥 {room.capacity}</span>
                    {resCount > 0 && <span style={{ fontSize: 10, background: "#1a1d2e", color: "#8890cc", padding: "2px 6px", borderRadius: 10, border: "1px solid #2a2e50" }}>{resCount} rez.</span>}
                  </div>
                </div>
              );
            })}

            {/* Entrance */}
            <div className="entrance-cell" style={{ gridColumn: "6 / 6" }}>
              <span style={{ fontSize: 22 }}>🚪</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: "#7ab0f0" }}>Wejście</span>
            </div>
            
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 12, marginTop: 24, maxWidth: 720 }}>
            {[
              { label: "Wszystkich sal", value: ROOMS.length, icon: "🏛️" },
              { label: "Wolnych teraz", value: ROOMS.filter(r => !isRoomBusy(r.id)).length, icon: "✅" },
              { label: "Zajętych teraz", value: ROOMS.filter(r => isRoomBusy(r.id)).length, icon: "🔴" },
              { label: "Wszystkich rezerwacji", value: Object.values(reservations).flat().length, icon: "📋" },
            ].map(stat => (
              <div key={stat.label} style={{ flex: 1, background: "#13151f", border: "1px solid #2a2e50", borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ fontSize: 18 }}>{stat.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 22, color: "#e8eaf6", marginTop: 4 }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: "#4a5080", marginTop: 2 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Side panel */}
        {selectedRoom && (
          <div className="panel" style={{ width: 360, padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Room header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 28 }}>{TYPE_ICONS[selectedRoom.type]}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 17, color: "#e8eaf6" }}>{selectedRoom.name}</div>
                    <div style={{ fontSize: 12, color: "#4a5080" }}>pojemność: {selectedRoom.capacity} osób</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                  <span className="badge badge-type">{selectedRoom.type}</span>
                  <span className={`badge ${isRoomBusy(selectedRoom.id) ? "badge-busy" : "badge-free"}`}>
                    <span className={`status-dot ${isRoomBusy(selectedRoom.id) ? "dot-busy" : "dot-free"}`} style={{ width: 6, height: 6 }} />
                    {isRoomBusy(selectedRoom.id) ? "Zajęta teraz" : "Wolna teraz"}
                  </span>
                </div>
              </div>
              <button className="close-btn" onClick={() => { setSelectedRoom(null); setShowForm(false); }}>✕</button>
            </div>

            <div style={{ height: 1, background: "#2a2e50" }} />

            {/* Filter + Add */}
            <div>
              <div className="section-header">Rezerwacje</div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
                <input
                  type="date"
                  className="form-input"
                  value={filterDate}
                  onChange={e => setFilterDate(e.target.value)}
                  style={{ flex: 1, fontSize: 12 }}
                />
                <button
                  className="btn btn-primary"
                  style={{ whiteSpace: "nowrap", padding: "8px 12px", fontSize: 12 }}
                  onClick={() => { setShowForm(v => !v); setError(""); }}
                >
                  {showForm ? "Anuluj" : "+ Dodaj"}
                </button>
              </div>

              {/* Add form */}
              {showForm && (
                <div style={{ background: "#1a1d2e", border: "1px solid #2a2e50", borderRadius: 10, padding: 14, marginBottom: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="section-header" style={{ marginBottom: 0 }}>Nowa rezerwacja</div>
                  <input className="form-input" placeholder="Imię i nazwisko" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                  <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: "#4a5080", marginBottom: 4 }}>Od (godz.)</div>
                      <select className="form-input" value={form.start} onChange={e => setForm(f => ({ ...f, start: Number(e.target.value) }))}>
                        {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
                      </select>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: "#4a5080", marginBottom: 4 }}>Do (godz.)</div>
                      <select className="form-input" value={form.end} onChange={e => setForm(f => ({ ...f, end: Number(e.target.value) }))}>
                        {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
                      </select>
                    </div>
                  </div>
                  <input className="form-input" placeholder="Cel rezerwacji (np. lekcja matematyki)" value={form.purpose} onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))} />
                  {error && <div style={{ fontSize: 12, color: "#e24b4a", background: "#2e0d0d", padding: "8px 10px", borderRadius: 6, border: "1px solid #6b1e1e" }}>{error}</div>}
                  <button className="btn btn-primary" onClick={handleAddReservation} style={{ width: "100%", padding: "10px 0" }}>
                    Zatwierdź rezerwację
                  </button>
                </div>
              )}

              {/* Reservation list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {filteredRes.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "24px 0", color: "#4a5080", fontSize: 13 }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                    Brak rezerwacji dla wybranej daty
                  </div>
                ) : (
                  filteredRes.map(res => (
                    <div key={res.id} className="res-card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "#e8eaf6" }}>{res.name}</div>
                          <div style={{ fontSize: 11, color: "#4a5080", marginTop: 2 }}>{res.purpose}</div>
                        </div>
                        <button
                          className="btn btn-danger"
                          style={{ padding: "4px 8px", fontSize: 11, marginLeft: 8, flexShrink: 0 }}
                          onClick={() => handleDelete(selectedRoom.id, res.id)}
                        >
                          Usuń
                        </button>
                      </div>
                      <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, color: "#4a5080" }}>📅 {res.date}</span>
                        <span style={{ fontSize: 11, color: "#5b70f0", background: "#0d1030", padding: "2px 8px", borderRadius: 8, fontWeight: 500 }}>
                          ⏰ {res.start}:00 – {res.end}:00
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Placeholder when no room selected */}
        {!selectedRoom && (
          <div style={{ width: 360, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12, color: "#4a5080", borderLeft: "1px solid #2a2e50", background: "#13151f" }}>
            <div style={{ fontSize: 48 }}>🏫</div>
            <div style={{ fontWeight: 600, fontSize: 15, color: "#6870a0" }}>Wybierz salę</div>
            <div style={{ fontSize: 13, textAlign: "center", maxWidth: 200 }}>Kliknij dowolną salę na mapie, aby zarządzać rezerwacjami</div>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
      )}
    </div>
  );
}