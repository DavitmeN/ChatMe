import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  doc, 
  getDoc 
} from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { ChevronLeft, Send, Users, Smile } from 'lucide-react';

const ChatRoom = () => {
  const { roomId } = useParams();
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [userProfile, setUserProfile] = useState(null);
  const scrollRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRoomAndUser = async () => {
      // Get Room Details
      const roomDoc = await getDoc(doc(db, 'chatRooms', roomId));
      if (roomDoc.exists()) setRoom(roomDoc.data());

      // Get Current User Profile
      if (auth.currentUser) {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (userDoc.exists()) setUserProfile(userDoc.data());
      }
    };

    fetchRoomAndUser();

    // Listen for Messages
    const q = query(
      collection(db, `chatRooms/${roomId}/messages`), 
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [roomId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !userProfile) return;

    const msg = newMessage;
    setNewMessage('');

    try {
      await addDoc(collection(db, `chatRooms/${roomId}/messages`), {
        text: msg,
        senderUid: auth.currentUser.uid,
        senderNickname: userProfile.nickname,
        senderAvatar: userProfile.avatar,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div className="screen-container" style={{ height: '100vh' }}>
      <header className="glass" style={{ 
        padding: '1rem', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '15px',
        borderBottom: '1px solid var(--glass-border)',
        zIndex: 10
      }}>
        <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', color: 'white' }}>
          <ChevronLeft size={24} />
        </button>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '1.1rem' }}>{room?.name || 'Cargando...'}</h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Online now</span>
        </div>
        <button style={{ background: 'none', border: 'none', color: 'white' }}>
          <Users size={22} />
        </button>
      </header>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {messages.map((msg) => {
          const isMine = msg.senderUid === auth.currentUser?.uid;
          return (
            <div key={msg.id} style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: isMine ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              alignSelf: isMine ? 'flex-end' : 'flex-start'
            }}>
              {!isMine && (
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '4px', marginLeft: '5px' }}>
                  {msg.senderNickname}
                </span>
              )}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                {!isMine && <span style={{ fontSize: '1.5rem' }}>{msg.senderAvatar}</span>}
                <div style={{ 
                  background: isMine ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                  padding: '12px 16px',
                  borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  color: 'white',
                  fontSize: '0.95rem'
                }}>
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSendMessage} className="glass" style={{ padding: '1rem', display: 'flex', gap: '10px' }}>
        <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}>
          <Smile size={24} />
        </button>
        <input 
          type="text" 
          className="input-field" 
          placeholder="Escribe un mensaje..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          style={{ padding: '10px 15px' }}
        />
        <button type="submit" className="btn btn-primary" style={{ padding: '10px', borderRadius: '50%', width: '45px', height: '45px' }}>
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default ChatRoom;
