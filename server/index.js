import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {roomId, owner, title, date, startTime, endTime} = JSON.parse(raw);
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ? AND status = ?')
      .get(roomId, date, endTime, startTime, 'active');
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime, 'active',
    );
    return send(response, 201, {ok: true});
  }

  // GET /api/bookings?owner=Nam
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    if (!owner) return send(response, 400, {error: 'Thiếu tham số owner'});
    const rows = db
      .prepare('SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id WHERE b.owner = ? ORDER BY b.date DESC, b.start_time DESC')
      .all(owner);
    return send(response, 200, rows);
  }

  // GET /api/rooms/:id/bookings?date=YYYY-MM-DD
  if (request.method === 'GET' && /^\/api\/rooms\/\d+\/bookings$/.test(url.pathname)) {
    const roomId = Number(url.pathname.split('/')[3]);
    const date = url.searchParams.get('date');
    if (!date) return send(response, 400, {error: 'Thiếu tham số date'});
    const rows = db
      .prepare('SELECT start_time, end_time FROM bookings WHERE room_id = ? AND date = ? AND status = ? ORDER BY start_time')
      .all(roomId, date, 'active');
    return send(response, 200, rows);
  }

  // PATCH /api/bookings/:id/cancel
  if (request.method === 'PATCH' && /^\/api\/bookings\/\d+\/cancel$/.test(url.pathname)) {
    const id = Number(url.pathname.split('/')[3]);
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!booking) return send(response, 404, {error: 'Không tìm thấy lịch'});
    if (booking.status === 'cancelled') return send(response, 400, {error: 'Lịch đã hủy trước đó'});
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    return send(response, 200, {ok: true});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
