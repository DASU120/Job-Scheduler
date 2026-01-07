import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJobById } from '../services/api';
import { toast } from 'react-toastify';

export default function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    setLoading(true);
    try {
      const data = await getJobById(id);
      setJob(data);
    } catch (error) {
      console.error('Failed to fetch job:', error);
      setError('Failed to load job details');
      toast.error('Job not found');
    } finally {
      setLoading(false);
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

  if (error || !job) {
    return (
      <div className="container py-8 text-center">
        <h2 className="text-xl font-bold text-gray-700 mb-2">Job Not Found</h2>
        <p className="text-gray-500 mb-4">The job you're looking for doesn't exist</p>
        <Link to="/" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-6">
        <Link to="/" className="text-primary hover:underline flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
      </div>

      <div className="card">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold">{job.taskName}</h1>
            <div className="flex space-x-2 mt-2">
              <span className={`status-badge ${getStatusBadgeClass(job.status)}`}>
                {job.status}
              </span>
              <span className={`font-medium ${getPriorityClass(job.priority)}`}>
                {job.priority} Priority
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-semibold mb-3">Payload</h2>
            <div className="bg-gray-50 p-4 rounded-md font-mono text-sm overflow-x-auto max-h-60">
              {job.payload ? (
                <pre>{JSON.stringify(JSON.parse(job.payload), null, 2)}</pre>
              ) : (
                <span className="text-gray-500">No payload data</span>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-3">Metadata</h2>
            <div className="space-y-3">
              <div>
                <span className="text-gray-500">Created:</span>
                <p>{new Date(job.createdAt).toLocaleString()}</p>
              </div>
              {job.updatedAt && (
                <div>
                  <span className="text-gray-500">Last Updated:</span>
                  <p>{new Date(job.updatedAt).toLocaleString()}</p>
                </div>
              )}
              {job.completedAt && (
                <div>
                  <span className="text-gray-500">Completed:</span>
                  <p>{new Date(job.completedAt).toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}