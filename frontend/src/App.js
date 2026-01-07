import { BrowserRouter as Router, Routes, Route,Link } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import JobList from './components/JobList';
import JobForm from './components/JobForm';
import JobDetail from './components/JobDetail';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="container py-4 flex justify-between items-center">
            <h1 className="text-xl font-bold text-primary">Job Scheduler</h1>
            <div className="flex space-x-4">
              <Link to="/" className="text-primary hover:text-blue-600 font-medium">Dashboard</Link>
              <Link to="/create" className="text-primary hover:text-blue-600 font-medium">Create Job</Link>
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<JobList />} />
          <Route path="/create" element={<JobForm />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
        </Routes>

        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
}

export default App;