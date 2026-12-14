import {useEffect, useState} from 'react';

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function RoomsTab({onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [date, setDate] = useState(todayISO());
  const [bookings, setBookings] = useState({});

  useEffect(() => {
    fetch('/api/rooms')
      .then((r) => r.json())
      .then(setRooms);
  }, []);

  useEffect(() => {
    if (rooms.length === 0) return;
    Promise.all(
      rooms.map((room) =>
        fetch(`/api/rooms/${room.id}/bookings?date=${date}`)
          .then((r) => r.json())
          .then((slots) => [room.id, slots]),
      ),
    ).then((entries) => setBookings(Object.fromEntries(entries)));
  }, [rooms, date]);

  return (
    <div>
      <h2 className="screen-title">Phòng họp</h2>
      <div className="filter-row">
        <label className="filter-label">
          Chọn ngày:
          <span className="filter-date-display" onClick={() => document.getElementById('room-date-picker').showPicker?.()}>
            {formatDate(date)}
            <input
              id="room-date-picker"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="filter-date-input"
            />
          </span>
        </label>
      </div>

      <div className="card-grid">
        {rooms.map((room) => {
          const slots = bookings[room.id] ?? [];
          return (
            <div className="card" key={room.id}>
              <div className="card-header">
                <span className="card-title">{room.name}</span>
                <span className="card-capacity">Sức chứa: {room.capacity} người</span>
              </div>
              <div className="card-body">
                {slots.length === 0 ? (
                  <p className="free-all-day">Còn trống cả ngày</p>
                ) : (
                  <ul className="slot-list">
                    {slots.map((s, i) => (
                      <li key={i}>
                        {s.start_time}–{s.end_time} đã đặt
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="card-footer">
                <button className="btn-primary" onClick={() => onBookRoom(room.id)}>
                  Đặt phòng này
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
