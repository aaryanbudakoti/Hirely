import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

function ViewApplicants() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplicants = async () => {
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      setApplications(res.data);
    } catch (error) {
      console.error('Failed to fetch applicants:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, [jobId]);

  const handleStatusChange = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      fetchApplicants();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };
  const downloadResume = async (app) => {
  try {
    const res = await api.get(`/applications/${app._id}/resume`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = app.resumeUrl.split('/').pop();
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download resume:', error);
    alert('Could not download the resume');
  }
};

  const statusBadge = {
    pending: 'badge-warning',
    reviewed: 'badge-primary',
    accepted: 'badge-accent',
    rejected: 'badge-danger',
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 24px' }}>
        <h2 style={{ marginBottom: '24px' }}>Applicants</h2>
        {[1, 2].map((i) => (
          <div key={i} className="skeleton" style={{ height: '130px', marginBottom: '16px' }} />
        ))}
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '48px 24px' }}>
      <Link to="/employer/dashboard" style={{ fontSize: '13.5px', color: 'var(--text-muted)', textDecoration: 'none' }}>
        ← Back to dashboard
      </Link>
      <h2 style={{ margin: '12px 0 4px' }}>Applicants</h2>
      <p style={{ marginBottom: '32px' }}>
        {applications.length} {applications.length === 1 ? 'application' : 'applications'} received
      </p>

      {applications.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
          <p>No applications yet.</p>
        </div>
      )}

      {applications.map((app) => (
        <div key={app._id} className="card card-hover" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '14px', marginBottom: '16px' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '50%',
              background: 'var(--primary-light)', color: 'var(--primary-dark)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px', fontWeight: 600, flexShrink: 0,
            }}>
              {app.candidate?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <h3 style={{ marginBottom: '2px' }}>{app.candidate?.name}</h3>
                  <p style={{ fontSize: '13.5px' }}>{app.candidate?.email}</p>
                </div>
                <span className={`badge ${statusBadge[app.status]}`}>{app.status}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
  
   <button onClick={() => downloadResume(app)} className="btn btn-outline btn-sm">
  Download resume
</button>

            {app.status === 'pending' || app.status === 'reviewed' ? (
              <>
                <button onClick={() => handleStatusChange(app._id, 'accepted')} className="btn btn-accent btn-sm">
                  Accept
                </button>
                <button onClick={() => handleStatusChange(app._id, 'rejected')} className="btn btn-danger btn-sm">
                  Reject
                </button>
              </>
            ) : (
              <span style={{ fontSize: '13px' }}>
                Decision made — application {app.status}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ViewApplicants;