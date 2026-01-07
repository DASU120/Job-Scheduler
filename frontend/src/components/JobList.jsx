import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, runJob } from '../services/api';
import { toast } from 'react-toastify';
import FilterBar from './FilterBar';

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningJobs, setRunningJobs] = useState({});

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async (filters = {}) => {
    setLoading(true);
    try {
      const data = await getJobs(filters);
      setJobs(data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (filteredJobs) => {
    setJobs(filteredJobs);
  };

  const handleRunJob = async (jobId) => {
    if (runningJobs[jobId]) return;
    
    setRunningJobs(prev => ({ ...prev, [jobId]: true }));
    
    try {
      await runJob(jobId);
      toast.success('Job started successfully!');
      
      setTimeout(fetchJobs, 3500);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to run job');
    } finally {
      setRunningJobs(prev => ({ ...prev, [jobId]: false }));
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'running': return 'status-running';
      case 'completed': return 'status-completed';
      default: return '';
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="container py-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Job Dashboard</h1>
        <Link to="/create" className="btn btn-primary">
          Create New Job
        </Link>
      </div>

      <FilterBar onFilter={handleFilter} />

      <div className="table-container card">
        {jobs.length === 0 ? (
          <div className="py-8 text-center text-gray-500">
            No jobs found. Create your first job!
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Task Name</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="font-mono">{job.id}</td>
                  <td>
                    <Link 
                      to={`/jobs/${job.id}`}
                      className="text-primary hover:underline font-medium"
                    >
                      {job.taskName}
                    </Link>
                  </td>
                  <td>
                    <span className={getPriorityClass(job.priority)}>
                      {job.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(job.status)}`}>
                      {job.status}
                    </span>
                  </td>
                  <td>
                    {new Date(job.createdAt).toLocaleString()}
                  </td>
                  <td>
                    {job.status === 'pending' && (
                      <button
                        onClick={() => handleRunJob(job.id)}
                        disabled={runningJobs[job.id]}
                        className="btn btn-success text-xs py-1 px-2"
                      >
                        {runningJobs[job.id] ? 'Starting...' : 'Run Job'}
                      </button>
                    )}
                    {job.status === 'running' && (
                      <span className="text-xs text-blue-600 font-medium">Processing...</span>
                    )}
                    {job.status === 'completed' && (
                      <span className="text-xs text-green-600 font-medium">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}