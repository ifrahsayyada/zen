import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import FocusModeOverlay from './components/FocusModeOverlay';
import Navbar from './components/Navbar';
import BoardPage from './pages/BoardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import StudyRoomPage from './pages/StudyRoomPage';
import { db, isConfigured } from './firebase';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';

function App() {
  const [tasks, setTasks] = useState(() => {
    if (!isConfigured) {
      const saved = localStorage.getItem('zen_tasks');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [focusMode, setFocusMode] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('zen_theme') || 'warm';
  });

  // Sync tasks from Firestore (or save to localStorage if not configured)
  useEffect(() => {
    if (!isConfigured || !db) {
      localStorage.setItem('zen_tasks', JSON.stringify(tasks));
      return;
    }

    const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      }));
      setTasks(tasksData);
    });
    return () => unsubscribe();
  }, [tasks, isConfigured]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('zen_theme', theme);
  }, [theme]);

  const handleAddTask = async (newTask) => {
    if (!isConfigured || !db) {
      setTasks([...tasks, {
        ...newTask,
        id: Date.now().toString(),
        status: 'todo',
        createdAt: new Date().toISOString()
      }]);
      return;
    }

    try {
      await addDoc(collection(db, "tasks"), {
        ...newTask,
        status: 'todo',
        createdAt: serverTimestamp()
      });
    } catch (e) {
      console.error("Error adding task: ", e);
      alert("Failed to sync task to cloud. Using local storage as fallback.");
    }
  };

  const handleMoveTask = async (id, newStatus) => {
    if (!isConfigured) {
      setTasks(current => current.map(t => t.id === id ? { ...t, status: newStatus } : t));
      return;
    }

    try {
      const taskRef = doc(db, "tasks", id);
      await updateDoc(taskRef, { status: newStatus });
    } catch (e) {
      console.error("Error moving task: ", e);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!isConfigured) {
      setTasks(current => current.filter(t => t.id !== id));
      return;
    }

    try {
      await deleteDoc(doc(db, "tasks", id));
    } catch (e) {
      console.error("Error deleting task: ", e);
    }
  };

  const handleCompleteTask = async (id) => {
    if (!isConfigured) {
      setTasks(current => current.map(t => t.id === id ? { ...t, completing: true } : t));
      setTimeout(() => {
        setTasks(current => current.map(t => t.id === id ? { ...t, status: 'done', completing: false } : t));
      }, 1250);
      return;
    }

    try {
      const taskRef = doc(db, "tasks", id);
      await updateDoc(taskRef, { completing: true });

      setTimeout(async () => {
        await updateDoc(taskRef, { 
          status: 'done', 
          completing: false 
        });
      }, 1250);
    } catch (e) {
      console.error("Error completing task: ", e);
    }
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen text-white relative flex flex-col">
        <Navbar onFocusMode={() => setFocusMode(true)} />

        <main className="flex-1 w-full mx-auto relative pb-12">
          <Routes>
            <Route path="/" element={
              <BoardPage 
                tasks={tasks}
                onAddTask={handleAddTask}
                onCompleteTask={handleCompleteTask}
                onMoveTask={handleMoveTask}
                onDeleteTask={handleDeleteTask}
              />
            } />
            <Route path="/analytics" element={<AnalyticsPage tasks={tasks} />} />
            <Route path="/study" element={<StudyRoomPage />} />
            <Route path="/settings" element={
              <SettingsPage theme={theme} onThemeChange={setTheme} />
            } />
          </Routes>
        </main>

        {focusMode && (
          <FocusModeOverlay 
            tasks={tasks}
            onComplete={handleCompleteTask}
            onMove={handleMoveTask}
            onDelete={handleDeleteTask}
            onExit={() => setFocusMode(false)}
          />
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;
