import React from 'react';
import TaskForm from '../components/TaskForm';
import KanbanBoard from '../components/KanbanBoard';

const BoardPage = ({ tasks, onAddTask, onCompleteTask, onMoveTask, onDeleteTask }) => {
  return (
    <>
      <TaskForm onAdd={onAddTask} />
      
      <KanbanBoard 
        tasks={tasks}
        onComplete={onCompleteTask}
        onMove={onMoveTask}
        onDelete={onDeleteTask}
      />
    </>
  );
};

export default BoardPage;
