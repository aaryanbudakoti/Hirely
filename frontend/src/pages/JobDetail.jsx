import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resumeFile, setResumeFile] = useState(null);
  const [applyStatus, setApplyStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [existing, setExisting] = useState(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data);
      } catch (error) {
        console.error('Failed to fetch job:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  useEffect(() => {
    setExisting(null);
    setApplyStatus('');
    if (user?.role !== 'candidate') return;

    api.get('/applications/my')
      .then((res) => {
        setExisting(res.data.find((app) => app.job?._id === id) || null);
      })
      .catch((error) => console.error('Failed to check application:', error));
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setApplyStatus('Please select a resume file.');
      return;
    }
    setSubmitting(true);
    setApplyStatus('');
    const formData = new FormData();
    formData.append('resume', resumeFile);
    try {
      await api.post(`/applications/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setApplyStatus('success');
    } catch (error) {
      setApplyStatus(error.response?.data?.message || 'Failed to apply.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 24px', maxWidth: '760px' }}>
        <div className="skeleton" style={{ height: '200px', marginBottom: '20px' }} />
        <div className="skeleton" style={{ height: '150px' }} />
      </div>
    );
  }
  if (!job) return <p style={{ padding: '48px 24px' }}>Job not found.</p>;

  return (
    <div className="container" style={{ padding: '48px 24px', maxWidth: '760px' }}>
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '12px',
            background: 'var(--primary)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', fontWeight: 600, flexShrink: 0,
          }}>
            {(job.postedBy?.companyName || job.postedBy?.name || 'J')[0].toUpperCase()}
          </div>
          <div>
            <h2 style={{ marginBottom: '4px' }}>{job.title}</h2>
            <p style={{ fontSize: '14.5px' }}>
              {job.postedBy?.companyName || job.postedBy?.name} · {job.location}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
          <span className="badge badge-primary">{job.jobType}</span>
          <span className="badge badge-accent">{job.category}</span>
          {job.salaryRange && <span className="badge badge-warning">{job.salaryRange}</span>}
        </div>

        <h3 style={{ fontSize: '15px', marginBottom: '10px' }}>Job description</h3>
        <p style={{ fontSize: '14.5px', whiteSpace: 'pre-wrap' }}>{job.description}</p>
      </div>

      {!user && (
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ marginBottom: '12px' }}>Log in as a candidate to apply for this role.</p>
          <a href="/login" className="btn btn-primary">Log in</a>
        </div>
      )}

      {user && user.role === 'candidate' && (
        <div className="card">
          <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Apply for this role</h3>
          {existing ? (
            <div className="badge badge-primary" style={{ fontSize: '14px', padding: '10px 16px' }}>
              You've already applied. Status: {existing.status}
            </div>
          ) : applyStatus === 'success' ? (
            <div className="badge badge-accent" style={{ fontSize: '14px', padding: '10px 16px' }}>
              Application submitted successfully
            </div>
          ) : (
            <form onSubmit={handleApply}>
              <label
                htmlFor="resume-upload"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  border: '1.5px dashed var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 16px',
                  cursor: 'pointer',
                  marginBottom: '16px',
                  background: 'var(--bg-soft)',
                  transition: 'border-color 0.18s ease',
                }}
              >
                <span style={{
                  width: '32px', height: '32px', borderRadius: '8px',
                  background: 'var(--primary-light)', color: 'var(--primary-dark)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '16px', flexShrink: 0,
                }}>
                  📄
                </span>
                <span style={{ fontSize: '14px', color: resumeFile ? 'var(--text)' : 'var(--text-muted)' }}>
                  {resumeFile ? resumeFile.name : 'Click to upload resume (PDF, DOC, DOCX)'}
                </span>
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                  style={{ display: 'none' }}
                />
              </label>
              <button type="submit" disabled={submitting} className="btn btn-accent">
                {submitting ? 'Submitting...' : 'Apply Now'}
              </button>
              {applyStatus && applyStatus !== 'success' && (
                <p style={{ marginTop: '10px', color: 'var(--danger)', fontSize: '13.5px' }}>{applyStatus}</p>
              )}
            </form>
          )}
        </div>
      )}

      {user && user.role === 'employer' && (
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '14px' }}>Employers cannot apply to jobs.</p>
        </div>
      )}
    </div>
  );
}

export default JobDetail;