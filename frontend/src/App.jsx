
import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/applications';

function App() {
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('Applied');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  // Fetch applications from MongoDB
  const fetchApplications = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch applications');
      }

      setApplications(data.data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      alert('Unable to load applications. Please check the backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Add a new application
  const addApplication = async () => {
    if (!company.trim() || !role.trim()) {
      alert('Please enter company name and job role.');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          company: company.trim(),
          role: role.trim(),
          status
        })
      });

      const data = await response.json();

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
    } catch (error) {
      alert('Unable to connect to the backend.');
    }
  };

  // Edit an existing application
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
      const response = await fetch(`${API_URL}/${app._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          company: newCompany.trim(),
          role: newRole.trim(),
          status: newStatus.trim()
        })
      });

      const data = await response.json();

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
    } catch (error) {
      alert('Unable to update application.');
    }
  };

  // Delete an application
  const deleteApplication = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this application?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Unable to delete application.');
        return;
      }

      setApplications((previous) =>
        previous.filter((app) => app._id !== id)
      );

      alert('Application deleted successfully!');
    } catch (error) {
      alert('Unable to delete application.');
    }
  };

  // Search and filter applications
  const filteredApplications = applications.filter((app) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      app.company.toLowerCase().includes(search) ||
      app.role.toLowerCase().includes(search);

    const matchesStatus =
      filterStatus === 'All' || app.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app">
      <header>
        <h1>CareerTrack</h1>
        <p>Your personal job & internship application tracker</p>
      </header>

      <main>
        <h2>Dashboard</h2>
        <p>Welcome! Track all your job and internship applications here.</p>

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
