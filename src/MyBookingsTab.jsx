import {useEffect, useState} from 'react';

const OWNER = 'Nam';

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export default function MyBookingsTab() {
  const [bookings, setBookings] = useState([]);

  const load = () => {
    fetch(`/api/bookings?owner=${encodeURIComponent(OWNER)}`)
      .then((r) => r.json())
      .then(setBookings);
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Bạn có chắc muốn hủy lịch này không?')) return;
    const res = await fetch(`/api/bookings/${id}/cancel`, {method: 'PATCH'});
    if (res.ok) {
      load();
    } else {
      const data = await res.json();
      alert(data.error ?? 'Hủy lịch thất bại');
    }
  };

  return (
    <div>
      <h2 className="screen-title">Lịch của tôi</h2>
      {bookings.length === 0 ? (
        <p>Chưa có lịch đặt nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((b) => (
            <div className="card" key={b.id}>
              <div className="card-header">
                <span className="card-title">{b.title}</span>
                <span
                  className="badge"
                  style={
                    b.status === 'cancelled'
                      ? {background: '#e5e7eb', color: '#374151'}
                      : {background: '#d1fae5', color: '#065f46'}
                  }
                >
                  {b.status === 'cancelled' ? 'Đã hủy' : 'Đã đặt'}
                </span>
              </div>
              <div className="card-body">
                <p>
                  <strong>Phòng:</strong> {b.room_name}
                </p>
                <p>
                  <strong>Ngày:</strong> {formatDate(b.date)}
                </p>
                <p>
                  <strong>Giờ:</strong> {b.start_time}–{b.end_time}
                </p>
              </div>
              {b.status !== 'cancelled' && (
                <div className="card-footer">
                  <button className="btn-cancel" onClick={() => cancel(b.id)}>
                    Hủy lịch
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
