import React from 'react';

const TaskCard = ({ task, onComplete, onMove, onDelete }) => {
  const priorityColor = {
    high: 'var(--priority-high)',
    medium: 'var(--priority-medium)',
    low: 'var(--priority-low)'
  }[task.priority];

  return (
    <div className={`task-card select-none animate-fade-in ${task.completing ? 'animate-antigravity' : ''}`}>
      <div 
        className="task-priority-indicator"
        style={{ backgroundColor: priorityColor }}
      />
      
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <button 
          onClick={() => onDelete(task.id)}
          className="task-delete-btn"
          title="Delete task"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
        </button>
      </div>
      
      {task.description && (
        <p className="task-desc">{task.description}</p>
      )}

      <div className="task-actions">
        <div className="task-move-group">
          {task.status !== 'todo' && (
            <button 
              onClick={() => onMove(task.id, task.status === 'done' ? 'in-progress' : 'todo')}
              className="btn-move"
            >
              ← Back
            </button>
          )}
          
          {task.status !== 'done' && (
             <button 
              onClick={() => onMove(task.id, task.status === 'todo' ? 'in-progress' : 'done')}
              className="btn-move"
             >
               {task.status === 'todo' ? 'Start →' : 'Done →'}
             </button>
          )}
        </div>

        {task.status !== 'done' && (
          <button 
            onClick={() => onComplete(task.id)}
            className="btn-complete"
            title="Complete (Antigravity)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Complete
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
