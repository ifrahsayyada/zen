import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db, isConfigured } from '../firebase';
import { 
  collection, onSnapshot, query, addDoc, updateDoc, 
  doc, setDoc, getDoc, orderBy, limit, serverTimestamp 
} from "firebase/firestore";

const StudyRoomPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [roomCode, setRoomCode] = useState(null);
  const [joining, setJoining] = useState(false);
  const [userName, setUserName] = useState(localStorage.getItem('zen_user_name') || '');
  const [isNaming, setIsNaming] = useState(!localStorage.getItem('zen_user_name'));
  
  const [members, setMembers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [roomData, setRoomData] = useState({ timer: '25:00', isActive: false, roomName: '' });
  const [roomName, setRoomName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Handle URL Join
  useEffect(() => {
    if (!isConfigured) return;
    const urlCode = searchParams.get('room');
    if (urlCode && !roomCode) {
      handleJoinRoom(urlCode.toUpperCase());
    }
  }, [searchParams, isConfigured]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };


  // Real-time Listeners
  useEffect(() => {
    if (!roomCode || !isConfigured) return;

    // Listen for Room Metadata
    const roomRef = doc(db, "rooms", roomCode);
    const unsubscribeRoom = onSnapshot(roomRef, (snapshot) => {
      if (snapshot.exists()) {
        setRoomData(snapshot.data());
      }
    });

    // Listen for Members
    const membersRef = collection(db, "rooms", roomCode, "members");
    const unsubscribeMembers = onSnapshot(membersRef, (snapshot) => {
      setMembers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Listen for Logs
    const logsRef = collection(db, "rooms", roomCode, "logs");
    const qLogs = query(logsRef, orderBy("timestamp", "desc"), limit(10));
    const unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Update individual status on join
    if (userName && db) {
      setDoc(doc(db, "rooms", roomCode, "members", userName), {
        name: userName,
        status: 'In Room',
        avatar: '👤',
        lastSeen: serverTimestamp()
      }, { merge: true }).catch(err => console.error("Error updating member status:", err));
    }

    return () => {
      unsubscribeRoom();
      unsubscribeMembers();
      unsubscribeLogs();
    };
  }, [roomCode, userName]);

  const handleCreateRoom = async (finalUserName, finalRoomName) => {
    if (!isConfigured || !db) {
      alert("Note: Cloud Sync is disabled. You are in 'Local Only' mode.");
      setRoomCode('LOCAL');
      return;
    }
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();
    try {
      await setDoc(doc(db, "rooms", code), {
        timer: '25:00',
        isActive: false,
        createdAt: serverTimestamp(),
        createdBy: finalUserName,
        roomName: finalRoomName || 'My Sanctuary'
      });
      await addDoc(collection(db, "rooms", code, "logs"), {
        text: `${finalUserName} created ${finalRoomName || 'the room'}`,
        timestamp: serverTimestamp()
      });
      localStorage.setItem('zen_user_name', finalUserName);
      setUserName(finalUserName);
      setRoomCode(code);
      setSearchParams({ room: code });
      setIsCreating(false);
    } catch (e) {
      console.error("Room creation error:", e);
      alert("Failed to create room.");
    }
  };

  const handleJoinRoom = async (code) => {
    if (!code) return;
    if (!isConfigured || !db) {
      alert("Database connection not established. Please check your Firebase configuration and internet connection.");
      return;
    }
    try {
      const roomRef = doc(db, "rooms", code);
      const docSnap = await getDoc(roomRef);
      
      if (docSnap.exists()) {
        setRoomCode(code);
        setSearchParams({ room: code });
        if (userName) {
          await addDoc(collection(db, "rooms", code, "logs"), {
            text: `${userName} joined the room`,
            timestamp: serverTimestamp()
          });
        }
      } else {
        alert("Room not found!");
        setSearchParams({});
      }
    } catch (e) {
      console.error("Join room error:", e);
      alert("Failed to join room. This is usually caused by an Ad-Blocker blocking Firebase. Try disabling it!");
    }
  };

  const saveUserName = () => {
    if (userName.trim()) {
      localStorage.setItem('zen_user_name', userName);
      setIsNaming(false);
    }
  };

  if (isNaming) {
    return (
      <div className="page-container animate-fade-in flex flex-col items-center justify-center text-center min-h-[60vh]">
        <h2 className="page-title">What's your name?</h2>
        <p className="page-subtitle">Your friends will see this in the study room.</p>
        <div className="task-form mt-8 max-w-xs w-full">
          <input 
            type="text" 
            placeholder="Enter name..." 
            className="input-field text-center mb-4" 
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
          <button onClick={saveUserName} className="btn-primary w-full">Continue</button>
        </div>
      </div>
    );
  }

  if (isCreating || (!roomCode && !joining)) {
    return (
      <div className="page-container animate-fade-in flex flex-col items-center justify-center text-center min-h-[70vh]">
        {!isCreating ? (
          <>
            <div className="w-24 h-24 mb-8 glass-pill flex items-center justify-center text-5xl animate-bounce-slow">
              🧘‍♂️
            </div>
            <h2 className="page-title text-4xl mb-4">The Zen Sanctuary</h2>
            <p className="page-subtitle max-w-lg mx-auto text-lg opacity-70">
              A shared celestial space to focus with friends. Sync your flow, see each other's progress, and stay motivated in real-time.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-12 w-full max-w-sm">
              <button onClick={() => setIsCreating(true)} className="btn-primary flex-1 py-4 text-lg shadow-lg">
                Create Sanctuary
              </button>
              <button onClick={() => setJoining(true)} className="focus-btn flex-1 py-4 border border-white/10 hover:border-white/20">
                Enter Room Code
              </button>
            </div>
          </>
        ) : (
          <div className="task-form mt-8 max-w-md w-full animate-fade-in">
            <h2 className="form-title text-3xl mb-8">Sanctuary Details</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-widest opacity-40 mb-2 font-bold text-left">Your Name</label>
                <input 
                  type="text" 
                  placeholder="What's your name?" 
                  className="input-field text-lg" 
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest opacity-40 mb-2 font-bold text-left">Sanctuary Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Focus Fellowship" 
                  className="input-field text-lg" 
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => handleCreateRoom(userName, roomName)} 
                  className="btn-primary flex-1 py-3"
                  disabled={!userName.trim() || !roomName.trim()}
                >
                  Create & Enter
                </button>
                <button onClick={() => setIsCreating(false)} className="focus-btn flex-1">Back</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (joining && !roomCode) {
    return (
       <div className="page-container animate-fade-in flex flex-col items-center justify-center text-center min-h-[60vh]">
        <h2 className="page-title">Join a Room</h2>
        <div className="task-form mt-8 max-w-xs w-full">
          <input 
            id="join-code"
            type="text" 
            placeholder="Enter 5-digit code" 
            className="input-field text-center text-2xl tracking-widest uppercase mb-4" 
            maxLength={5} 
          />
          <div className="flex gap-2">
            <button 
              onClick={() => handleJoinRoom(document.getElementById('join-code').value.toUpperCase())} 
              className="btn-primary w-full"
            >
              Join Room
            </button>
            <button onClick={() => setJoining(false)} className="focus-btn">Cancel</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in relative">
      {!isConfigured && (
        <div className="absolute top-0 right-0 glass-pill text-[10px] uppercase font-bold px-3 py-1 text-yellow-500 border-yellow-500/30">
          ⚠️ Local Only Mode
        </div>
      )}
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="page-title mb-1 text-3xl">{roomData.roomName || 'Sanctuary'}</h2>
          <p className="page-subtitle mb-0">Code: <span className="font-mono text-accent-color font-bold">{roomCode}</span> • Studying with {members.length} people</p>
        </div>
        <button className="focus-btn mb-1" onClick={() => {
          const url = window.location.href;
          const shareText = `🧘 Join my Zen Sanctuary: ${roomData.roomName || 'Sanctuary'}\n🔑 Code: ${roomCode}\n🔗 Link: ${url}`;
          navigator.clipboard.writeText(shareText);
          triggerToast("Sanctuary invite copied!");
        }}>
          <span>Copy Invite Link</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-8">
          <div className="glass-panel text-center py-16 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent-color to-transparent opacity-20"></div>
            <h3 className="text-xs uppercase tracking-widest opacity-40 mb-6 font-bold">Current Focus Session</h3>
            <div className="text-8xl font-thin mb-10 tracking-tighter" style={{ color: 'var(--text-color)', fontFamily: 'monospace' }}>
              {roomData.timer}
            </div>
            <div className="flex justify-center gap-6">
              <button className="btn-primary px-10 py-3 rounded-full shadow-xl hover:scale-105 transition-transform" onClick={() => triggerToast("Shared synchronization active.")}>
                SYNC FLOW
              </button>
            </div>
          </div>

          <div className="glass-panel border-0" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <h3 className="section-title text-sm opacity-50 mb-8 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent-color animate-pulse"></span>
              LIVE ACTIVITY FEED
            </h3>
            <div className="space-y-3">
              {logs.length === 0 && <p className="opacity-30 text-center py-6 italic text-sm">Waiting for the first spark of activity...</p>}
              {logs.map(log => (
                <div key={log.id} className="flex justify-between items-center py-4 px-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <span className="text-sm font-medium opacity-90">{log.text}</span>
                  <span className="text-[10px] uppercase tracking-wider opacity-40 font-bold">just now</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-8">
          <div className="glass-panel py-8 px-6">
            <h3 className="section-title text-xs opacity-40 mb-8 text-center tracking-widest px-0">CO-STUDIERS</h3>
            <div className="space-y-6">
              {members.map(member => (
                <div key={member.id} className="flex flex-col items-center gap-2 group">
                  <div className="w-16 h-16 rounded-full glass-pill flex items-center justify-center text-3xl shadow-lg border border-white/10 group-hover:scale-110 transition-transform relative" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    {member.name === userName ? '⭐' : (member.avatar || '👤')}
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-bg-color" style={{ background: member.status === 'Focusing' ? 'var(--priority-low)' : 'var(--priority-medium)' }}></div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-bold opacity-90">{member.name} {member.name === userName && '(You)'}</div>
                    <div className="text-[9px] uppercase tracking-tighter opacity-40 font-black">{member.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel border-dashed p-6 text-center" style={{ borderColor: 'var(--accent-color)', background: 'rgba(216, 140, 108, 0.03)' }}>
            <h3 className="text-[10px] uppercase tracking-widest mb-2 font-black" style={{ color: 'var(--accent-color)' }}>Active Vibe</h3>
            <p className="text-sm italic opacity-60">"Stay focused, stay present."</p>
          </div>
        </div>
      </div>
      {showToast && (
        <div className="toast-container">
          <div className="toast">
            <span className="toast-icon">✨</span>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyRoomPage;
