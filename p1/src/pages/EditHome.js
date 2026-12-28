import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import '../Style/AdminDashboard.css';

export default function EditHome() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [uploadingKey, setUploadingKey] = useState(null);

  const [homeSections, setHomeSections] = useState({
    home_hero: { section_key: 'home_hero', title: '', subtitle: '', body_text: '', image_url: '' },
    home_slide_1: { section_key: 'home_slide_1', title: '', subtitle: '', body_text: '', image_url: '' },
    home_slide_2: { section_key: 'home_slide_2', title: '', subtitle: '', body_text: '', image_url: '' },
    home_slide_3: { section_key: 'home_slide_3', title: '', subtitle: '', body_text: '', image_url: '' },
    home_world_heading: { section_key: 'home_world_heading', title: '', subtitle: '', body_text: '', image_url: '' },
    home_card_1: { section_key: 'home_card_1', title: '', subtitle: '', body_text: '', image_url: '' },
    home_card_2: { section_key: 'home_card_2', title: '', subtitle: '', body_text: '', image_url: '' },
    home_card_3: { section_key: 'home_card_3', title: '', subtitle: '', body_text: '', image_url: '' }
  });

  const serverRoot = api.defaults.baseURL ? api.defaults.baseURL.replace(/\/api\/?$/, '') : 'http://localhost:5000';

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchHomeData = async () => {
      try {
        const res = await api.get('/admin');
        if (res.data?.content) {
          const c = res.data.content;
          setHomeSections((prev) => ({
            home_hero: { ...prev.home_hero, ...c.home_hero },
            home_slide_1: { ...prev.home_slide_1, ...c.home_slide_1 },
            home_slide_2: { ...prev.home_slide_2, ...c.home_slide_2 },
            home_slide_3: { ...prev.home_slide_3, ...c.home_slide_3 },
            home_world_heading: { ...prev.home_world_heading, ...c.home_world_heading },
            home_card_1: { ...prev.home_card_1, ...c.home_card_1 },
            home_card_2: { ...prev.home_card_2, ...c.home_card_2 },
            home_card_3: { ...prev.home_card_3, ...c.home_card_3 }
          }));
        }
      } catch (err) {
        console.error("Failed to load home data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, [navigate]);

  const updateHomeField = (key, field, value) => {
    setHomeSections((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value }
    }));
  };

  const handleHomeImageUpload = async (sectionKey, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);

    try {
      setUploadingKey(sectionKey);
      const res = await api.post('/admin/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateHomeField(sectionKey, 'image_url', res.data.image_url);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to upload image.");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSaveHome = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/content', {
        sections: Object.values(homeSections)
      });
      alert(res.data.message || "Home page updated successfully!");
      navigate('/admin'); // Redirects back to Admin page after saving
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update Home Page.");
    }
  };

  if (loading) return <div className="admin-container"><p>Loading Home Page Editor...</p></div>;

  return (
    <div className="admin-container">
      <header className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Edit Home Page</h1>
          <p>Update the hero banner, featured slideshow, and destination cards.</p>
        </div>
        <button
          type="button"
          className="admin-delete-btn"
          onClick={() => navigate('/admin')}
        >
          Back to Admin Panel
        </button>
      </header>

      <section className="admin-card">
        <form onSubmit={handleSaveHome} className="admin-form">
          <h3>Hero Banner</h3>
          <label>Hero Main Title</label>
          <input
            type="text"
            value={homeSections.home_hero.title || ''}
            onChange={(e) => updateHomeField('home_hero', 'title', e.target.value)}
            required
          />
          <label>Hero Subtitle</label>
          <textarea
            rows="2"
            value={homeSections.home_hero.subtitle || ''}
            onChange={(e) => updateHomeField('home_hero', 'subtitle', e.target.value)}
            required
          />

          <h3 style={{ marginTop: '1.5rem' }}>Featured Slideshow (3 Slides)</h3>
          {['home_slide_1', 'home_slide_2', 'home_slide_3'].map((slideKey, idx) => (
            <div key={slideKey} style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '12px' }}>
              <strong>Slide {idx + 1}</strong>
              <label>Location / Country Title</label>
              <input
                type="text"
                value={homeSections[slideKey].title || ''}
                onChange={(e) => updateHomeField(slideKey, 'title', e.target.value)}
                required
              />
              <label>Caption / Description</label>
              <input
                type="text"
                value={homeSections[slideKey].subtitle || ''}
                onChange={(e) => updateHomeField(slideKey, 'subtitle', e.target.value)}
                required
              />
              <label>Upload New Slide Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleHomeImageUpload(slideKey, e.target.files[0])}
              />
              {uploadingKey === slideKey && <small>Uploading...</small>}
              {homeSections[slideKey].image_url && (
                <img
                  src={`${serverRoot}${homeSections[slideKey].image_url}`}
                  alt={`Slide ${idx + 1}`}
                  style={{ width: '120px', height: '70px', objectFit: 'cover', marginTop: '6px', display: 'block', borderRadius: '4px' }}
                />
              )}
            </div>
          ))}

          <h3 style={{ marginTop: '1.5rem' }}>Around the World Cards</h3>
          <label>Section Heading</label>
          <input
            type="text"
            value={homeSections.home_world_heading.title || ''}
            onChange={(e) => updateHomeField('home_world_heading', 'title', e.target.value)}
            required
          />

          {['home_card_1', 'home_card_2', 'home_card_3'].map((cardKey, idx) => (
            <div key={cardKey} style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px', marginBottom: '12px' }}>
              <strong>Destination Card {idx + 1}</strong>
              <label>Card Title</label>
              <input
                type="text"
                value={homeSections[cardKey].title || ''}
                onChange={(e) => updateHomeField(cardKey, 'title', e.target.value)}
                required
              />
              <label>Upload New Card Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleHomeImageUpload(cardKey, e.target.files[0])}
              />
              {uploadingKey === cardKey && <small>Uploading...</small>}
              {homeSections[cardKey].image_url && (
                <img
                  src={`${serverRoot}${homeSections[cardKey].image_url}`}
                  alt={`Card ${idx + 1}`}
                  style={{ width: '120px', height: '70px', objectFit: 'cover', marginTop: '6px', display: 'block', borderRadius: '4px' }}
                />
              )}
            </div>
          ))}

          <button type="submit" className="admin-save-btn">Save & Return to Admin Panel</button>
        </form>
      </section>
    </div>
  );
}
