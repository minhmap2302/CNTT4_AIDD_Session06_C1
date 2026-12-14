import {useEffect, useState} from 'react';

const makeEmpty = (roomId = '1') => ({
  roomId,
  owner: 'Nam',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
});

export default function BookingForm({preselectedRoom, onRoomUsed}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(makeEmpty());
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/rooms').then((r) => r.json()).then(setRooms);
  }, []);

  // Áp dụng phòng được chọn sẵn từ màn Phòng họp
  useEffect(() => {
    if (preselectedRoom) {
      setForm((prev) => ({...prev, roomId: preselectedRoom}));
      onRoomUsed?.();
    }
  }, [preselectedRoom]);

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({...form, [name]: e.target.value}),
  });

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/bookings', {method: 'POST', body: JSON.stringify(form)});
    const result = await res.json();
    setMessage(res.ok ? 'Đã đặt phòng thành công' : result.error);
  };

  return (
    <form onSubmit={submit} className="booking-form">
      <label>
        Phòng
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nội dung
        <input {...field('title')} placeholder="Tiêu đề cuộc họp" />
      </label>
      <label>
        Ngày
        <input type="date" {...field('date')} />
      </label>
      <label>
        Từ
        <input type="time" {...field('startTime')} />
      </label>
      <label>
        Đến
        <input type="time" {...field('endTime')} />
      </label>
      <button type="submit" className="btn-primary">Đặt phòng</button>
      {message && (
        <p className={message === 'Đã đặt phòng thành công' ? 'form-message--ok' : 'form-message--err'}>
          {message}
        </p>
      )}
    </form>
  );
}
