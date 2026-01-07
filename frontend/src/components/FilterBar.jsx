import { useState, useEffect } from 'react';
import { getJobs } from '../services/api';

export default function FilterBar({ onFilter }) {
  const [filters, setFilters] = useState({
    status: '',
    priority: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const jobs = await getJobs(filters);
        onFilter(jobs);
      } catch (error) {
        console.error('Failed to fetch filtered jobs:', error);
      }
    };

    fetchData();
  }, [filters, onFilter]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-6">
      <div className="w-full sm:w-64">
        <label htmlFor="status" className="form-label">Status</label>
        <select
          id="status"
          name="status"
          value={filters.status}
          onChange={handleChange}
          className="form-select w-full"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="w-full sm:w-64">
        <label htmlFor="priority" className="form-label">Priority</label>
        <select
          id="priority"
          name="priority"
          value={filters.priority}
          onChange={handleChange}
          className="form-select w-full"
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>
    </div>
  );
}