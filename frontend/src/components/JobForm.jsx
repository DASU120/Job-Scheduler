import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob } from '../services/api';
import { toast } from 'react-toastify';

const TASK_TEMPLATES = {
  'Send Email': {
    fields: [
      { name: 'email', label: 'Recipient Email', type: 'email', required: true },
      { name: 'subject', label: 'Subject Line', type: 'text', required: true },
      { name: 'body', label: 'Email Body', type: 'textarea' }
    ]
  },
  'Generate Report': {
    fields: [
      { name: 'reportType', label: 'Report Type', type: 'select', options: ['daily', 'weekly', 'monthly'], required: true },
      { name: 'format', label: 'Format', type: 'select', options: ['pdf', 'csv', 'excel'], required: true }
    ]
  },
  'Sync Data': {
    fields: [
      { name: 'source', label: 'Source System', type: 'text', required: true },
      { name: 'destination', label: 'Destination System', type: 'text', required: true }
    ]
  }
};

export default function JobForm() {
  const [taskType, setTaskType] = useState('Send Email'); 
  const [formData, setFormData] = useState({
    taskName: '',
    priority: 'Medium'
  });
  const [customFields, setCustomFields] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const template = TASK_TEMPLATES[taskType];
    const initialPayload = {};
    template.fields.forEach(field => {
      initialPayload[field.name] = field.type === 'select' && field.options.length > 0 
        ? field.options[0] 
        : '';
    });
    setCustomFields(initialPayload);
  }, [taskType]);

  const validateForm = () => {
    const template = TASK_TEMPLATES[taskType];
    
    for (const field of template.fields) {
      if (field.required && (!customFields[field.name] || customFields[field.name].trim() === '')) {
        toast.error(`Please fill in the required field: ${field.label}`);
        return false;
      }
      
      if (field.type === 'email' && customFields[field.name]) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(customFields[field.name])) {
          toast.error('Please enter a valid email address');
          return false;
        }
      }
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);

    try {
      const jobData = {
        taskName: formData.taskName || taskType,
        priority: formData.priority,
        payload: customFields
      };

      console.log('Creating job with data:', jobData);
      
      await createJob(jobData);

      toast.success('Job created successfully!');
      navigate('/');
    } catch (error) {
      console.error('Job creation error:', error);
      
      let errorMessage = 'Failed to create job';
      
      if (error.response) {
        errorMessage = error.response.data.error || errorMessage;
        
        if (error.response.status === 400) {
          toast.error(`Validation Error: ${errorMessage}`);
        } else {
          toast.error(errorMessage);
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check if backend is running.';
        toast.error(errorMessage);
      } else {
        errorMessage = error.message || 'An unexpected error occurred';
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTaskTypeChange = (type) => {
    setTaskType(type);
    setFormData(prev => ({ ...prev, taskName: type }));
  };

  return (
    <div className="container py-8">
      <div className="card">
        <h1 className="text-2xl font-bold mb-6">Create New Job</h1>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Task Type</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
              {Object.keys(TASK_TEMPLATES).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTaskTypeChange(type)}
                  className={`p-4 border rounded-lg text-left hover:border-primary transition-all ${
                    taskType === type ? 'border-primary bg-blue-50' : 'border-gray-300'
                  }`}
                >
                  <h3 className="font-medium">{type}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {type === 'Send Email' && 'Send emails to users'}
                    {type === 'Generate Report' && 'Create scheduled reports'}
                    {type === 'Sync Data' && 'Transfer data between systems'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group mt-6">
            <label htmlFor="taskName" className="form-label">Job Name</label>
            <input
              type="text"
              id="taskName"
              value={formData.taskName || taskType}
              onChange={(e) => setFormData(prev => ({ ...prev, taskName: e.target.value }))}
              className="form-input"
              placeholder={`e.g., ${taskType} for Marketing Team`}
              required
            />
            <p className="mt-1 text-sm text-gray-500">
              Give your job a descriptive name (defaults to task type if left blank)
            </p>
          </div>

          <div className="mt-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">Job Details</h2>
            {TASK_TEMPLATES[taskType].fields.map(field => (
              <div key={field.name} className="form-group">
                <label htmlFor={field.name} className="form-label">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>
                {field.type === 'select' ? (
                  <select
                    id={field.name}
                    value={customFields[field.name] || ''}
                    onChange={(e) => setCustomFields(prev => ({ 
                      ...prev, 
                      [field.name]: e.target.value 
                    }))}
                    className="form-select"
                    required={field.required}
                  >
                    <option value="">Select {field.label.toLowerCase()}</option>
                    {field.options.map(option => (
                      <option key={option} value={option}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    id={field.name}
                    value={customFields[field.name] || ''}
                    onChange={(e) => setCustomFields(prev => ({ 
                      ...prev, 
                      [field.name]: e.target.value 
                    }))}
                    className="form-textarea"
                    rows="3"
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                  />
                ) : (
                  <input
                    type={field.type}
                    id={field.name}
                    value={customFields[field.name] || ''}
                    onChange={(e) => setCustomFields(prev => ({ 
                      ...prev, 
                      [field.name]: e.target.value 
                    }))}
                    className="form-input"
                    required={field.required}
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="form-group mt-6">
            <label htmlFor="priority" className="form-label">Priority</label>
            <select
              id="priority"
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
              className="form-select"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">
              Higher priority jobs will be processed first
            </p>
          </div>

          <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className={`btn btn-primary ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Job...
                </span>
              ) : 'Create Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}