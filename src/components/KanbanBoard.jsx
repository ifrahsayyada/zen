import React from 'react';
import TaskCard from './TaskCard';

const KanbanBoard = ({ tasks, onComplete, onMove, onDelete }) => {
  const columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'done', title: 'Done' }
  ];

  return (
    <div className="board-container">
      {columns.map(col => (
        <div key={col.id} className="kanban-column">
          <div className="column-header">
            <h2 className="column-title">
              <span className={`status-dot status-${col.id}`}></span>
              {col.title}
            </h2>
            <div className="task-count">
              {tasks.filter(t => t.status === col.id).length}
            </div>
          </div>
          
          <div className="column-body">
            {tasks
              .filter(task => task.status === col.id)
              .sort((a, b) => {
                const p = { high: 3, medium: 2, low: 1 };
                return p[b.priority] - p[a.priority];
              })
              .map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  onComplete={onComplete}
                  onMove={onMove}
                  onDelete={onDelete}
                />
              ))}
              
              {tasks.filter(t => t.status === col.id).length === 0 && (
                <div className="empty-column-state">
                  All clear!
                </div>
              )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default KanbanBoard;
