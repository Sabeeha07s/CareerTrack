
import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api';
const APPLICATIONS_URL = `${API_URL}/applications`;

function App() {
  // Authentication state
  const [token, setToken] = useState(
    () => localStorage.getItem('careertrack_token')
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('careertrack_user')) || null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Application state
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('Applied');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  // Common authorization headers
  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  });

  // Logout
  const logout = () => {
    localStorage.removeItem('careertrack_token');
    localStorage.removeItem('careertrack_user');

    setToken(null);
    setUser(null);
    setApplications([]);
    setShowForm(false);
    setLoading(true);
    setAuthError('');
  };

  // Login and signup
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!authEmail.trim() || !authPassword) {
      setAuthError('Please enter your email and password.');
      return;
    }

    if (authMode === 'signup' && !authName.trim()) {
      setAuthError('Please enter your name.');
      return;
    }

    if (authMode === 'signup' && authPassword.length < 6) {
      setAuthError('Password must contain at least 6 characters.');
      return;
    }

    setAuthLoading(true);

    try {
      const endpoint =
        authMode === 'signup' ? '/auth/signup' : '/auth/login';

      const body =
        authMode === 'signup'
          ? {
              name: authName.trim(),
              email: authEmail.trim(),
              password: authPassword
            }
          : {
              email: authEmail.trim(),
              password: authPassword
            };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Authentication failed.');
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid response from the server.');
      }

      localStorage.setItem('careertrack_token', data.token);
      localStorage.setItem('careertrack_user', JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);
      setAuthPassword('');
      setAuthError('');
    } catch (error) {
      setAuthError(error.message || 'Unable to connect to the backend.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Fetch only the logged-in user's applications
  const fetchApplications = async () => {
    try {
      const response = await fetch(APPLICATIONS_URL, {
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch applications.');
      }

      setApplications(data.data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      alert(error.message || 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchApplications();
    } else {
      setLoading(false);
    }
  }, [token]);

  // Add application
  const addApplication = async () => {
    if (!company.trim() || !role.trim()) {
      alert('Please enter company name and job role.');
      return;
    }

    try {
      const response = await fetch(APPLICATIONS_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          company: company.trim(),
          role: role.trim(),
          status
        })
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      if (!response.ok || !data.success) {
        alert(data.message || 'Unable to add application.');
        return;
      }

      setApplications((previous) => [...previous, data.data]);
      setCompany('');
      setRole('');
      setStatus('Applied');
      setShowForm(false);

      alert('Application added successfully!');
    } catch {
      alert('Unable to connect to the backend.');
    }
  };

  // Edit application
  const editApplication = async (app) => {
    const newCompany = prompt('Enter company name:', app.company);
    if (newCompany === null) return;

    const newRole = prompt('Enter job role:', app.role);
    if (newRole === null) return;

    const newStatus = prompt(
      'Enter status (Applied, Interview, Selected, Rejected):',
      app.status
    );
    if (newStatus === null) return;

    const allowedStatuses = [
      'Applied',
      'Interview',
      'Selected',
      'Rejected'
    ];

    if (!newCompany.trim() || !newRole.trim()) {
      alert('Company name and job role cannot be empty.');
      return;
    }

    if (!allowedStatuses.includes(newStatus.trim())) {
      alert('Please enter a valid status.');
      return;
    }

    try {
      const response = await fetch(`${APPLICATIONS_URL}/${app._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          company: newCompany.trim(),
          role: newRole.trim(),
          status: newStatus.trim()
        })
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      if (!response.ok || !data.success) {
        alert(data.message || 'Unable to update application.');
        return;
      }

      setApplications((previous) =>
        previous.map((item) =>
          item._id === app._id ? data.data : item
        )
      );

      alert('Application updated successfully!');
    } catch {
      alert('Unable to update application.');
    }
  };

  // Delete application
  const deleteApplication = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this application?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${APPLICATIONS_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        return;
      }

      if (!response.ok || !data.success) {
        alert(data.message || 'Unable to delete application.');
        return;
      }

      setApplications((previous) =>
        previous.filter((app) => app._id !== id)
      );

      alert('Application deleted successfully!');
    } catch {
      alert('Unable to delete application.');
    }
  };

  // Search and filter
  const filteredApplications = applications.filter((app) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      app.company.toLowerCase().includes(search) ||
      app.role.toLowerCase().includes(search);

    const matchesStatus =
      filterStatus === 'All' || app.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Login and signup screen
  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>CareerTrack</h1>
          <p className="auth-subtitle">
            Your personal job & internship application tracker
          </p>

          <h2>
            {authMode === 'login' ? 'Welcome Back!' : 'Create Your Account'}
          </h2>

          <p>
            {authMode === 'login'
              ? 'Login to manage your applications.'
              : 'Sign up to start tracking your career journey.'}
          </p>

          <form onSubmit={handleAuth}>
            {authMode === 'signup' && (
              <input
                type="text"
                placeholder="Full Name"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              required
              minLength={6}
            />

            {authError && (
              <p className="auth-error">{authError}</p>
            )}

            <button type="submit" disabled={authLoading}>
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Login'
                  : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            {authMode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
            {' '}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
                setAuthError('');
              }}
            >
              {authMode === 'login' ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="app">
      <header>
        <h1>CareerTrack</h1>
        <p>Your personal job & internship application tracker</p>
        <p>Welcome, {user?.name || user?.email || 'User'}!</p>
        <button onClick={logout}>Logout</button>
      </header>

      <main>
        <h2>Dashboard</h2>
        <p>Track all your job and internship applications here.</p>

        <div className="stats">
          <div className="stat-card">
            <h3>Total Applications</h3>
            <h2>{applications.length}</h2>
          </div>

          <div className="stat-card">
            <h3>Applied</h3>
            <h2>
              {applications.filter((app) => app.status === 'Applied').length}
            </h2>
          </div>

          <div className="stat-card">
            <h3>Interviews</h3>
            <h2>
              {applications.filter((app) => app.status === 'Interview').length}
            </h2>
          </div>

          <div className="stat-card">
            <h3>Selected</h3>
            <h2>
              {applications.filter((app) => app.status === 'Selected').length}
            </h2>
          </div>
        </div>

        <button onClick={() => setShowForm(true)}>
          Add Application
        </button>

        {showForm && (
          <div className="application-form">
            <h2>Add New Application</h2>

            <input
              type="text"
              placeholder="Company Name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />

            <input
              type="text"
              placeholder="Job Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>

            <button onClick={addApplication}>
              Save Application
            </button>

            <button onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        )}

        <h2>My Applications</h2>

        <div className="search-filter">
          <input
            type="text"
            placeholder="Search by company or job role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <p>Loading applications...</p>
        ) : applications.length === 0 ? (
          <p>No applications added yet.</p>
        ) : filteredApplications.length === 0 ? (
          <p>No matching applications found.</p>
        ) : (
          <div className="applications-list">
            {filteredApplications.map((app) => (
              <div key={app._id} className="application-card">
                <h3>{app.company}</h3>
                <p>{app.role}</p>
                <p>Status: {app.status}</p>

                <button onClick={() => editApplication(app)}>
                  Edit
                </button>

                <button onClick={() => deleteApplication(app._id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
