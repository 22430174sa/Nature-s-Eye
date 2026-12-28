import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import '../Style/AdminDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [photographers, setPhotographers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [aboutSections, setAboutSections] = useState({
    about_header: { section_key: 'about_header', title: '', subtitle: '', body_text: '' },
    about_who: { section_key: 'about_who', title: '', subtitle: '', body_text: '' },
    about_mission: { section_key: 'about_mission', title: '', subtitle: '', body_text: '' },
    about_features: { section_key: 'about_features', title: '', subtitle: '', body_text: '' },
    about_vision: { section_key: 'about_vision', title: '', subtitle: '', body_text: '' },
    about_footer: { section_key: 'about_footer', title: '', subtitle: '', body_text: '' }
  });
  const [contactUs, setContactUs] = useState({ title: '', subtitle: '', body_text: '' });
  const [loading, setLoading] = useState(true);

  const fetchAdminData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin');
      setPhotographers(res.data.photographers || []);
      setClubs(res.data.clubs || []);
      if (res.data.content) {
        setAboutSections((prev) => ({
          about_header: res.data.content.about_header || prev.about_header,
          about_who: res.data.content.about_who || prev.about_who,
          about_mission: res.data.content.about_mission || prev.about_mission,
          about_features: res.data.content.about_features || prev.about_features,
          about_vision: res.data.content.about_vision || prev.about_vision,
          about_footer: res.data.content.about_footer || prev.about_footer
        }));
        if (res.data.content.contact_us) {
          setContactUs(res.data.content.contact_us);
        }
      }
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAdminData();
  }, [navigate, fetchAdminData]);

  const handleSaveAboutUs = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/content', {
        sections: Object.values(aboutSections)
      });
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update About Us.");
    }
  };

  const handleSaveContactUs = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/content', {
        section_key: 'contact_us',
        title: contactUs.title,
        subtitle: contactUs.subtitle,
        body_text: contactUs.body_text
      });
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update Contact Us.");
    }
  };

  const handleDeletePhotographer = async (userId, name) => {
    if (!window.confirm(`Permanently delete photographer "${name}" and all their photos?`)) return;
    try {
      await api.post('/delete-user', { user_id: userId });
      window.dispatchEvent(new Event("authUpdated"));
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete photographer.");
    }
  };

  const handleDeleteClub = async (clubId, clubName) => {
    if (!window.confirm(`Delete club expedition "${clubName}"?`)) return;
    try {
      await api.delete(`/admin/clubs/${clubId}`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete club.");
    }
  };

  if (loading) return <div className="admin-container"><p>Loading Admin Panel...</p></div>;

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Admin Control Panel</h1>
        <p>Manage site pages, photographers, and club expeditions.</p>
        <button
          type="button"
          className="admin-save-btn"
          style={{ width: 'auto', marginTop: '10px' }}
          onClick={() => navigate('/admin/edithomepage')}
        >
          Edit Home Page
        </button>
      </header>
      <div className="admin-content-grid">
        <section className="admin-card">
          <h2>Edit About Us Page</h2>
          <form onSubmit={handleSaveAboutUs} className="admin-form">
            <label>Page Main Title</label>
            <input type="text" value={aboutSections.about_header.title} onChange={(e) => setAboutSections({ ...aboutSections, about_header: { ...aboutSections.about_header, title: e.target.value } })} />
            <label>Page Subtitle</label>
            <input type="text" value={aboutSections.about_header.subtitle} onChange={(e) => setAboutSections({ ...aboutSections, about_header: { ...aboutSections.about_header, subtitle: e.target.value } })} />
            <label>Section 1 ({aboutSections.about_who.title})</label>
            <textarea rows="3" value={aboutSections.about_who.body_text} onChange={(e) => setAboutSections({ ...aboutSections, about_who: { ...aboutSections.about_who, body_text: e.target.value } })} />
            <label>Section 2 ({aboutSections.about_mission.title})</label>
            <textarea rows="2" value={aboutSections.about_mission.body_text} onChange={(e) => setAboutSections({ ...aboutSections, about_mission: { ...aboutSections.about_mission, body_text: e.target.value } })} />
            <label>Section 3 ({aboutSections.about_features.title})</label>
            <textarea rows="4" value={aboutSections.about_features.body_text} onChange={(e) => setAboutSections({ ...aboutSections, about_features: { ...aboutSections.about_features, body_text: e.target.value } })} />
            <label>Section 4 ({aboutSections.about_vision.title})</label>
            <textarea rows="2" value={aboutSections.about_vision.body_text} onChange={(e) => setAboutSections({ ...aboutSections, about_vision: { ...aboutSections.about_vision, body_text: e.target.value } })} />
            <label>Bottom Banner Text</label>
            <input type="text" value={aboutSections.about_footer.title} onChange={(e) => setAboutSections({ ...aboutSections, about_footer: { ...aboutSections.about_footer, title: e.target.value } })} />
            <button type="submit" className="admin-save-btn">Save All About Us Sections</button>
          </form>
        </section>
        <section className="admin-card">
          <h2>Edit Contact Us Page</h2>
          <form onSubmit={handleSaveContactUs} className="admin-form">
            <label>Heading Title</label>
            <input type="text" value={contactUs.title} onChange={(e) => setContactUs({ ...contactUs, title: e.target.value })} required />
            <label>Contact Email</label>
            <input type="text" value={contactUs.subtitle} onChange={(e) => setContactUs({ ...contactUs, subtitle: e.target.value })} required />
            <label>Location / Info Text</label>
            <textarea rows="4" value={contactUs.body_text} onChange={(e) => setContactUs({ ...contactUs, body_text: e.target.value })} required />
            <button type="submit" className="admin-save-btn">Save Contact Us</button>
          </form>
        </section>
      </div>
      <section className="admin-card admin-table-section">
        <h2>Manage Photographers ({photographers.length})</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Country</th>
              <th>Joined</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {photographers.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.first_name} {p.last_name}</td>
                <td>{p.email}</td>
                <td>{p.country}</td>
                <td>{p.joined_date}</td>
                <td>
                  <button onClick={() => handleDeletePhotographer(p.id, `${p.first_name} ${p.last_name}`)} className="admin-delete-btn">
                    Delete Photographer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="admin-card admin-table-section">
        <h2>Manage Club Expeditions ({clubs.length})</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Club Name</th>
              <th>Trip Title</th>
              <th>Country</th>
              <th>Contact Email</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {clubs.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.club_name}</td>
                <td>{c.trip_title}</td>
                <td>{c.country}</td>
                <td>{c.contact_email}</td>
                <td>
                  <button onClick={() => handleDeleteClub(c.id, c.club_name)} className="admin-delete-btn">
                    Delete Club
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
