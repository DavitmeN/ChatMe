import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, arrayUnion, collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { ChevronLeft, Edit2, Check, UserPlus, MessageCircle } from 'lucide-react';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [newNickname, setNewNickname] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;

    // Fetch Profile
    const unsubProfile = onSnapshot(doc(db, 'users', auth.currentUser.uid), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setProfile(data);
        setNewNickname(data.nickname);
      }
    });

    // Fetch Friendships (Accepted)
    const qFriends = query(
      collection(db, 'friendships'),
      where('users', 'array-contains', auth.currentUser.uid),
      where('status', '==', 'accepted')
    );
    const unsubFriends = onSnapshot(qFriends, (snapshot) => {
      setFriends(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Fetch Friend Requests (Pending)
    const qReq = query(
      collection(db, 'friendships'),
      where('users', 'array-contains', auth.currentUser.uid),
      where('status', '==', 'pending')
    );
    const unsubReq = onSnapshot(qReq, (snapshot) => {
      setRequests(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubProfile();
      unsubFriends();
      unsubReq();
    };
  }, []);

  const handleUpdateNickname = async () => {
    if (!newNickname.trim()) return;
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        nickname: newNickname.trim()
      });
      setIsEditing(false);
    } catch (e) { console.error(e); }
  };

  return (
    <div className="screen-container">
      <header className="glass" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', color: 'white' }}>
          <ChevronLeft size={24} />
        </button>
        <h3 style={{ fontSize: '1.2rem' }}>Mi Perfil</h3>
      </header>

      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>{profile?.avatar}</div>
        
        {isEditing ? (
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center' }}>
            <input 
              className="input-field" 
              value={newNickname} 
              onChange={e => setNewNickname(e.target.value)}
              style={{ padding: '8px', maxWidth: '200px' }}
            />
            <button onClick={handleUpdateNickname} className="btn btn-primary" style={{ padding: '8px' }}>
              <Check size={18} />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.8rem' }}>{profile?.nickname}</h2>
            <button onClick={() => setIsEditing(true)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}>
              <Edit2 size={18} />
            </button>
          </div>
        )}
        <p style={{ color: 'var(--text-muted)', marginTop: '5px' }}>ID: {auth.currentUser?.uid.slice(0, 8)}...</p>
      </div>

      <div style={{ padding: '0 1.5rem 2rem' }}>
        <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Solicitudes Pendientes ({requests.length})</h4>
        {requests.map(req => (
          <div key={req.id} className="glass" style={{ padding: '1rem', borderRadius: '12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Nuevo Amigo</span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-primary" style={{ padding: '5px 15px', fontSize: '0.8rem' }}>Aceptar</button>
              <button style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '5px 15px', borderRadius: '8px' }}>Rechazar</button>
            </div>
          </div>
        ))}

        <h4 style={{ margin: '1.5rem 0 1rem', color: 'var(--text-muted)' }}>Amigos ({friends.length})</h4>
        {friends.length === 0 ? (
          <div className="glass" style={{ padding: '2rem', textAlign: 'center', borderRadius: '16px' }}>
            <UserPlus size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>Aún no tienes amigos. ¡Empieza a chatear!</p>
          </div>
        ) : (
          friends.map(friend => (
            <div key={friend.id} className="glass" style={{ padding: '1rem', borderRadius: '12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.5rem' }}>{friend.avatar || '👤'}</span>
                <span>{friend.nickname || 'Amigo'}</span>
              </div>
              <button className="btn btn-primary" style={{ padding: '8px' }}>
                <MessageCircle size={18} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Profile;
