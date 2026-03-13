import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { Users, LogOut, User as UserIcon, MessageSquare, Globe, Hash } from 'lucide-react';

const CATEGORIES = [
  { id: 'age', name: 'Edad', icon: <Hash size={18}/> },
  { id: 'region', name: 'Regiones', icon: <Globe size={18}/> },
  { id: 'interest', name: 'Intereses', icon: <MessageSquare size={18}/> }
];

const Home = () => {
  const [rooms, setRooms] = useState([]);
  const [activeCategory, setActiveCategory] = useState('age');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, [activeCategory]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'chatRooms'), where('category', '==', activeCategory));
      const querySnapshot = await getDocs(q);
      const roomsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRooms(roomsData);
    } catch (error) {
      console.error("Error fetching rooms:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = (roomId) => {
    navigate(`/chat/${roomId}`);
  };

  return (
    <div className="screen-container">
      <header className="glass" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Explorar</h2>
        <div style={{ display: 'flex', gap: '15px' }}>
          <button onClick={() => navigate('/profile')} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
            <UserIcon size={24} />
          </button>
          <button onClick={() => auth.signOut()} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
            <LogOut size={24} />
          </button>
        </div>
      </header>

      <div style={{ padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className="glass"
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                border: activeCategory === cat.id ? '1px solid var(--primary)' : '1px solid var(--glass-border)',
                background: activeCategory === cat.id ? 'rgba(37, 106, 244, 0.2)' : 'var(--glass-bg)',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              {cat.icon}
              <span style={{ fontSize: '0.8rem' }}>{cat.name}</span>
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gap: '15px' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Cargando salas...</p>
          ) : rooms.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No hay salas en esta categoría.</p>
          ) : (
            rooms.map(room => (
              <div key={room.id} className="glass" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{room.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <Users size={14} />
                    <span>{room.activeUsers || 0}/50 conectados</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleJoin(room.id)} 
                  className="btn btn-primary" 
                  style={{ padding: '8px 20px', fontSize: '0.9rem' }}
                >
                  Entrar
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <nav className="glass" style={{ 
        marginTop: 'auto', 
        padding: '1rem', 
        display: 'flex', 
        justifyContent: 'space-around',
        borderTop: '1px solid var(--glass-border)',
        position: 'sticky',
        bottom: 0
      }}>
        <button style={{ color: 'var(--primary)', background: 'none', border: 'none' }}><Globe size={24}/></button>
        <button onClick={() => navigate('/friends')} style={{ color: 'white', background: 'none', border: 'none' }}><Users size={24}/></button>
        <button onClick={() => navigate('/profile')} style={{ color: 'white', background: 'none', border: 'none' }}><UserIcon size={24}/></button>
      </nav>
    </div>
  );
};

export default Home;
