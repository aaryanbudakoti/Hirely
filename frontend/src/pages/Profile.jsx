import { useState, useEffect } from 'react';
import api from '../services/api';

const BRANCHES = ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE'];

const FIELDS = [
  { name: 'rollNumber', label: 'Roll number', academic: true },
  { name: 'phone', label: 'Phone (10 digits)' },
  { name: 'branch', label: 'Branch', academic: true, options: BRANCHES },
  { name: 'batch', label: 'Batch (passing year)', type: 'number', academic: true },
  { name: 'cgpa', label: 'CGPA', type: 'number', academic: true },
  { name: 'activeBacklogs', label: 'Active backlogs', type: 'number', academic: true },
  { name: 'tenthPercent', label: '10th %', type: 'number', academic: true },
  { name: 'twelfthPercent', label: '12th %', type: 'number', academic: true },
  { name: 'skills', label: 'Skills (comma separated)' },
  { name: 'linkedin', label: 'LinkedIn URL' },
  { name: 'github', label: 'GitHub URL' },
];

const toForm = (profile = {}) =>
  Object.fromEntries(
    FIELDS.map(({ name }) => [
      name,
      name === 'skills' ? (profile.skills || []).join(', ') : profile[name] ?? '',
    ])
  );

function Profile() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState(toForm());
  const [photoUrl, setPhotoUrl] = useState('');
  const [message, setMessage] = useState({ text: '', isError: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPhoto = async () => {
    try {
      const res = await api.get('/profile/me/photo', { responseType: 'blob' });
      setPhotoUrl(URL.createObjectURL(res.data));
    } catch {
      setPhotoUrl(''); // no photo yet
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/profile/me');
        setUser(res.data);
        setForm(toForm(res.data.studentProfile));
        if (res.data.studentProfile?.photoPublicId) await loadPhoto();
      } catch {
        setMessage({ text: 'Could not load your profile', isError: true });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', isError: false });
    try {
      const skills = form.skills.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await api.put('/profile/me', { ...form, skills });
      setUser(res.data);
      setForm(toForm(res.data.studentProfile));
      setMessage({ text: 'Profile saved', isError: false });
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Could not save profile', isError: true });
    } finally {
      setSaving(false);
    }
  };

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;

    const data = new FormData();
    data.append('photo', file);
    try {
      await api.put('/profile/me/photo', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await loadPhoto();
      setMessage({ text: 'Photo updated', isError: false });
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Could not upload photo', isError: true });
    }
  };

  if (loading) return <p style={{ padding: '48px 24px' }}>Loading...</p>;

  const verified = user?.studentProfile?.verified;

  return (
    <div className="container" style={{ padding: '48px 24px', maxWidth: '760px' }}>
      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
        {photoUrl ? (
          <img src={photoUrl} alt="Your profile" style={{ width: '96px', height: '96px', borderRadius: '50%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '96px', height: '96px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 600 }}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div>
          <h2 style={{ marginBottom: '4px' }}>{user?.name}</h2>
          <p style={{ fontSize: '14px', marginBottom: '10px' }}>{user?.email}</p>
          <span className={`badge ${verified ? 'badge-accent' : 'badge-warning'}`} style={{ marginRight: '10px' }}>
            {verified ? 'Verified' : 'Not verified'}
          </span>
          <label className="btn btn-outline btn-sm">
            Change photo
            <input type="file" accept=".jpg,.jpeg,.png" onChange={handlePhoto} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <form className="card" onSubmit={handleSave}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', columnGap: '16px' }}>
          {FIELDS.map((field) => (
            <div key={field.name}>
              <label className="field-label" htmlFor={field.name}>{field.label}</label>
              {field.options ? (
                <select id={field.name} name={field.name} className="input" value={form[field.name]} onChange={handleChange} disabled={verified && field.academic}>
                  <option value="">Select</option>
                  {field.options.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              ) : (
                <input id={field.name} name={field.name} className="input" type={field.type || 'text'} step="any" value={form[field.name]} onChange={handleChange} disabled={verified && field.academic} />
              )}
            </div>
          ))}
        </div>

        <button type="submit" className="btn btn-accent" disabled={saving}>
          {saving ? 'Saving...' : 'Save profile'}
        </button>
        {message.text && (
          <p style={{ marginTop: '10px', fontSize: '13.5px', color: message.isError ? 'var(--danger)' : 'var(--accent-dark)' }}>
            {message.text}
          </p>
        )}
      </form>
    </div>
  );
}

export default Profile;