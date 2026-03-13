import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInAnonymously, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { MessageCircle } from 'lucide-react';

const EMOJIS = ['😎', '🤖', '👻', '🦊', '🐱', '🐶', '🦄', '🦁', '🦉', '🦋', '⭐', '🔥'];

const Login = () => {
  const [nickname, setNickname] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState(EMOJIS[0]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!nickname.trim()) return;

    setLoading(true);
    try {
      const { user } = await signInAnonymously(auth);
      
      const userData = {
        uid: user.uid,
        nickname: nickname.trim(),
        avatar: selectedEmoji,
        createdAt: new Date(),
        lastActive: new Date(),
        friends: []
      };

      await setDoc(doc(db, 'users', user.uid), userData);
      
      navigate('/home');
    } catch (error) {
      console.error("Error signing in:", error);
      alert("Error joining. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-container animate-fade" style={{ padding: '2rem', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ 
          width: '80px', 
          height: '80px', 
          background: 'var(--primary)', 
          borderRadius: '24px', 
          display: 'inline-flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          boxShadow: '0 10px 30px var(--primary-glow)',
          marginBottom: '1rem'
        }}>
          <MessageCircle size={40} color="white" />
        </div>
        <h1 className="title-large" style={{ marginBottom: '0.5rem' }}>ChatMe</h1>
        <p style={{ color: 'var(--text-muted)' }}>Chat anónimo, amigos reales.</p>
      </div>

      <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Escribe tu Nickname
          </label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Ej. GalaxyExplorer"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={15}
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Elige tu Avatar
          </label>
          <div style={{ 
            display: 'flex', 
            gap: '10px', 
            overflowX: 'auto', 
            padding: '10px 0',
            scrollbarWidth: 'none'
          }}>
            {EMOJIS.map(emoji => (
              <button
                key={emoji}
                type="button"
                onClick={() => setSelectedEmoji(emoji)}
                style={{
                  fontSize: '2rem',
                  padding: '10px',
                  borderRadius: '16px',
                  border: selectedEmoji === emoji ? '2px solid var(--primary)' : '2px solid transparent',
                  background: selectedEmoji === emoji ? 'rgba(37, 106, 244, 0.1)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading} 
          className="btn btn-primary" 
          style={{ width: '100%', padding: '16px', marginTop: '1rem' }}
        >
          {loading ? 'Entrando...' : 'Empezar a Chatear'}
        </button>
      </form>
    </div>
  );
};

export default Login;
