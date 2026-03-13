import React from 'react';
import TaskCard from './TaskCard';

const FocusModeOverlay = ({ tasks, onComplete, onMove, onDelete, onExit }) => {
  // Find the highest priority "todo" or "in-progress" task
  const focusTask = tasks
    .filter(t => t.status !== 'done')
    .sort((a, b) => {
      const p = { high: 3, medium: 2, low: 1 };
      return p[b.priority] - p[a.priority];
    })[0];

  return (
    <div className="focus-overlay animate-fade-in">
      <button 
        onClick={onExit}
        className="focus-exit-btn"
      >
        Exit Focus Mode
      </button>

      <div className="focus-header">
        <h1 className="focus-title">
          Focus Mode
        </h1>
        <p className="focus-subtitle">
          {focusTask ? "One thing at a time." : "You're all caught up! Take a break."}
        </p>
      </div>

      {focusTask && (
        <div className="focus-task-container">
          <TaskCard 
            task={focusTask}
            onComplete={onComplete}
            onMove={onMove}
            onDelete={onDelete}
          />
        </div>
      )}
    </div>
  );
};

export default FocusModeOverlay;
