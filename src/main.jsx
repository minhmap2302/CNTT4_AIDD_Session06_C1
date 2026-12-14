import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsTab from './RoomsTab.jsx';
import MyBookingsTab from './MyBookingsTab.jsx';
import './styles.css';

const TABS = [
  {id: 'booking', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

function App() {
  const [activeTab, setActiveTab] = useState('booking');
  const [preselectedRoom, setPreselectedRoom] = useState(null);

  const handleBookRoom = (roomId) => {
    setPreselectedRoom(String(roomId));
    setActiveTab('booking');
  };

  return (
    <>
      <header className="app-header">
        <span className="app-logo">Đặt phòng họp</span>
        <nav className="tab-nav">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn${activeTab === tab.id ? ' tab-btn--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {activeTab === 'booking' && (
          <BookingForm
            preselectedRoom={preselectedRoom}
            onRoomUsed={() => setPreselectedRoom(null)}
          />
        )}
        {activeTab === 'rooms' && <RoomsTab onBookRoom={handleBookRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsTab />}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
