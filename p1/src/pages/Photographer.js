import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import PhotoCard from "../component/PhotoCard";
import PhotographerStudios from "../component/PhotographerStudios";
import api from "../api";
import "../Style/Photographer.css";
import Flag from "react-world-flags";

function Photographer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const [showUploadForm, setShowUploadForm] = useState(false);
  const [photoData, setPhotoData] = useState({ title: "", category: "Mountains", location: "", description: "" });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [showEditForm, setShowEditForm] = useState(false);
  const [editData, setEditData] = useState({ tagline: "", instagram_url: "", achievement_1: "", achievement_2: "", achievement_3: "", statement: "" });
  const [avatarFile, setAvatarFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const fetchPhotographerData = useCallback(async () => {
    try {
      setLoading(true);
      const slugToFetch = id || "amjad-ayoub";
      const res = await api.get(`/photographers?slug=${slugToFetch}`);
      setProfile(res.data);
      setPhotos(res.data.photos || []);
      setEditData({
        tagline: res.data.tagline || "",
        instagram_url: res.data.instagramUrl || "",
        achievement_1: res.data.achievements?.[0] || "",
        achievement_2: res.data.achievements?.[1] || "",
        achievement_3: res.data.achievements?.[2] || "",
        statement: res.data.statement || ""
      });
    } catch (err) {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPhotographerData();
  }, [fetchPhotographerData]);

  const isOwner = currentUser && profile && Number(currentUser.id) === Number(profile.user_id);

  const handlePhotoUpload = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      alert("Please select a photo file.");
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append("photographer_id", currentUser.id);
    formData.append("photographer_name", profile.name);
    formData.append("title", photoData.title);
    formData.append("category", photoData.category);
    formData.append("location", photoData.location);
    formData.append("description", photoData.description);
    formData.append("image", imageFile);
    try {
      await api.post("/photos", formData);
      alert("Photo uploaded successfully!");
      setPhotoData({ title: "", category: "Mountains", location: "", description: "" });
      setImageFile(null);
      setShowUploadForm(false);
      fetchPhotographerData();
    } catch (err) {
      alert(err.response?.data?.error || "Server error while uploading photo.");
    } finally {
      setUploading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    const formData = new FormData();
    formData.append("tagline", editData.tagline);
    formData.append("instagram_url", editData.instagram_url);
    formData.append("achievement_1", editData.achievement_1);
    formData.append("achievement_2", editData.achievement_2);
    formData.append("achievement_3", editData.achievement_3);
    formData.append("statement", editData.statement);
    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }
    try {
      await api.put(`/photographers/${currentUser.id}`, formData);
      alert("Profile updated successfully!");
      setShowEditForm(false);
      setAvatarFile(null);
      fetchPhotographerData();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure you want to permanently delete your account, profile, and all uploaded photos?")) return;
    try {
      await api.delete(`/users/${currentUser.id}`);
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("authUpdated"));
      alert("Your account has been deleted.");
      navigate("/signup");
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete account.");
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm("Delete this photo permanently?")) return;
    try {
      await api.delete(`/photos/${photoId}`);
      fetchPhotographerData();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete photo.");
    }
  };

  if (loading) return <div className="profile-page-container"><p>Loading profile...</p></div>;
  if (!profile) return <div className="profile-page-container"><p>Photographer not found.</p></div>;
  return (
    <div className="profile-page-container">
      <header className="profile-header">
        <div className="profile-info-left">
          <img src={profile.avatar} alt={profile.name} className="profile-avatar" />
          <div className="profile-title-block">
            <h1>
              {profile.name} — {profile.country}{" "}
              <Flag code={profile.flag} className="profile-country-flag" />
            </h1>
            <p className="profile-tagline">{profile.tagline}</p>
          </div>
        </div>
        <div className="profile-action-buttons">
          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => { setShowUploadForm(!showUploadForm); setShowEditForm(false); }}
                className="upload-toggle-btn"
              >
                {showUploadForm ? "Close Upload" : "+ Upload New Photo"}
              </button>
              <button
                type="button"
                onClick={() => { setShowEditForm(!showEditForm); setShowUploadForm(false); }}
                className="edit-profile-btn"
              >
                {showEditForm ? "Close Edit" : "Edit Profile"}
              </button>
              <button type="button" onClick={handleDeleteAccount} className="delete-account-btn">
                Delete Account
              </button>
            </>
          )}
          {profile.instagramUrl && (
            <>
              <a href={profile.instagramUrl} target="_blank" rel="noreferrer" className="instagram-btn">
                View on Instagram
              </a>
              <button type="button" onClick={() => setShowQR(true)} className="qr-square-btn" aria-label="Show Instagram QR Code">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <path d="M14 14h3v3h-3z" />
                  <path d="M18 18h3v3h-3z" />
                  <path d="M14 20h2" />
                  <path d="M20 14v2" />
                </svg>
              </button>
            </>
          )}
        </div>
      </header>

      {isOwner && (
        <PhotographerStudios
          showUploadForm={showUploadForm}
          photoData={photoData}
          setPhotoData={setPhotoData}
          setImageFile={setImageFile}
          uploading={uploading}
          handlePhotoUpload={handlePhotoUpload}
          showEditForm={showEditForm}
          editData={editData}
          setEditData={setEditData}
          setAvatarFile={setAvatarFile}
          savingProfile={savingProfile}
          handleProfileUpdate={handleProfileUpdate}
        />
      )}

      {showQR && profile.instagramUrl && (
        <div className="qr-modal-overlay" onClick={() => setShowQR(false)}>
          <div className="qr-modal-box" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="qr-close-btn" onClick={() => setShowQR(false)}>X</button>
            <h3>Follow {profile.name}</h3>
            <p className="qr-subtitle">Scan with your phone camera to view reels and posts</p>
            <div className="qr-code-wrapper">
              <QRCodeSVG value={profile.instagramUrl} size={190} fgColor="#2d6a3e" bgColor="#ffffff" />
            </div>
            <a href={profile.instagramUrl} target="_blank" rel="noreferrer" className="instagram-direct-link">
              Open Instagram in Browser
            </a>
          </div>
        </div>
      )}

      <section className="profile-bio-box">
        <div className="bio-col-left">
          <h3>Joined Nature's Eye: {profile.joinedDate}</h3>
          <ul>
            {profile.achievements.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="bio-divider"></div>
        <div className="bio-col-right">
          <h3>Why I Photograph Nature</h3>
          <p>{profile.statement}</p>
        </div>
      </section>

      <section className="profile-photos-grid">
        {photos.length === 0 ? (
          <p>No photos found for {profile.name} yet.</p>
        ) : (
          photos.map((photo) => (
            <div key={photo.id} className="owner-photo-wrapper">
              <PhotoCard photo={photo} minimal={true} />
              {isOwner && (
                <button
                  type="button"
                  onClick={() => handleDeletePhoto(photo.id)}
                  className="delete-single-photo-btn"
                >
                  🗑 Delete Photo
                </button>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Photographer;
