import React, { useMemo } from 'react';

const AnalyticsPage = ({ tasks }) => {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'done').length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    
    const high = tasks.filter(t => t.priority === 'high').length;
    const medium = tasks.filter(t => t.priority === 'medium').length;
    const low = tasks.filter(t => t.priority === 'low').length;

    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    return { total, completed, inProgress, todo, high, medium, low, rate };
  }, [tasks]);

  const StatCard = ({ label, value, color }) => (
    <div className="glass-panel stat-card">
      <div className="stat-accent" style={{ background: color }} />
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );

  const PriorityRow = ({ label, count, total, color }) => {
    const width = total === 0 ? 0 : (count / total) * 100;
    return (
      <div className="priority-item">
        <span className="priority-label">{label}</span>
        <div className="priority-bar-bg">
          <div 
            className="priority-bar-fill" 
            style={{ width: `${width}%`, background: color }} 
          />
        </div>
        <span className="priority-count">{count}</span>
      </div>
    );
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="header-section text-center mb-8">
        <h2 className="page-title">Analytics Dashboard</h2>
        <p className="page-subtitle">Visualizing your progress and focus.</p>
      </div>
      
      <div className="analytics-grid">
        <StatCard label="Total Tasks" value={stats.total} color="var(--accent-color)" />
        <StatCard label="Completed" value={stats.completed} color="var(--priority-low)" />
        <StatCard label="Top Focus" value={stats.inProgress} color="var(--priority-medium)" />
        <StatCard label="Success Rate" value={`${stats.rate}%`} color="var(--priority-high)" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-panel progress-container">
          <h3 className="section-title mb-2 text-xl font-bold" style={{ color: 'var(--text-color)' }}>Overall Progress</h3>
          <p className="text-sm opacity-60 mb-6">Percentage of all tasks marked as done.</p>
          
          <div className="progress-bar-wrapper">
            <div 
              className="progress-bar-fill"
              style={{ width: `${stats.rate}%` }}
            />
          </div>
          
          <div className="flex justify-between items-center text-sm font-bold">
            <span className="opacity-50">Board Completion</span>
            <span style={{ color: 'var(--accent-color)' }}>{stats.rate}%</span>
          </div>
        </div>

        <div className="glass-panel p-8">
          <h3 className="section-title mb-4 text-xl font-bold" style={{ color: 'var(--text-color)' }}>Priority Breakdown</h3>
          <p className="text-sm opacity-60 mb-8">Distribution of tasks by urgency.</p>
          
          <div className="priority-distribution">
            <PriorityRow label="High" count={stats.high} total={stats.total} color="var(--priority-high)" />
            <PriorityRow label="Medium" count={stats.medium} total={stats.total} color="var(--priority-medium)" />
            <PriorityRow label="Low" count={stats.low} total={stats.total} color="var(--priority-low)" />
          </div>
        </div>
      </div>

      {tasks.length === 0 && (
        <div className="glass-panel p-12 mt-8 text-center border-dashed border-2 opacity-60">
          <p className="text-lg">No task data yet. Populate your board to see trends!</p>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
