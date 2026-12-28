import React from "react";

function PhotographerStudios({
  showUploadForm,
  photoData,
  setPhotoData,
  setImageFile,
  uploading,
  handlePhotoUpload,
  showEditForm,
  editData,
  setEditData,
  setAvatarFile,
  savingProfile,
  handleProfileUpdate
}) {
  return (
    <>
      {showUploadForm && (
        <section className="upload-studio-box">
          <h3>Add a New Photo to Your Portfolio</h3>
          <form onSubmit={handlePhotoUpload} className="upload-studio-form">
            <input
              type="text"
              placeholder="Photo Title *"
              value={photoData.title}
              onChange={(e) => setPhotoData({ ...photoData, title: e.target.value })}
              className="upload-input"
              required
            />
            <div className="upload-row-two-col">
              <select
                value={photoData.category}
                onChange={(e) => setPhotoData({ ...photoData, category: e.target.value })}
                className="upload-input"
                required
              >
                <option value="Beaches">Beaches</option>
                <option value="Islands">Islands</option>
                <option value="Forests">Forests</option>
                <option value="Mountains">Mountains</option>
                <option value="Oceans">Oceans</option>
              </select>
              <input
                type="text"
                placeholder="Location *"
                value={photoData.location}
                onChange={(e) => setPhotoData({ ...photoData, location: e.target.value })}
                className="upload-input"
                required
              />
            </div>
            <textarea
              placeholder="Description *"
              rows="3"
              value={photoData.description}
              onChange={(e) => setPhotoData({ ...photoData, description: e.target.value })}
              className="upload-textarea"
              required
            />
            <div className="upload-file-group">
              <label>Choose Image File *</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                required
              />
            </div>
            <button type="submit" disabled={uploading} className="upload-submit-btn">
              {uploading ? "Uploading..." : "Publish Photo"}
            </button>
          </form>
        </section>
      )}

      {showEditForm && (
        <section className="upload-studio-box">
          <h3>Customize Your Photographer Profile</h3>
          <form onSubmit={handleProfileUpdate} className="upload-studio-form">
            <div className="upload-file-group">
              <label>Profile Picture (Avatar)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAvatarFile(e.target.files[0])}
              />
            </div>
            <input
              type="text"
              placeholder="Short Tagline"
              value={editData.tagline}
              onChange={(e) => setEditData({ ...editData, tagline: e.target.value })}
              className="upload-input"
            />
            <input
              type="url"
              placeholder="Instagram Profile Link"
              value={editData.instagram_url}
              onChange={(e) => setEditData({ ...editData, instagram_url: e.target.value })}
              className="upload-input"
            />
            <div className="upload-file-group">
              <label>Your Top 3 Achievements</label>
              <div className="achievements-inputs-list">
                <input
                  type="text"
                  placeholder="Achievement 1"
                  value={editData.achievement_1}
                  onChange={(e) => setEditData({ ...editData, achievement_1: e.target.value })}
                  className="upload-input"
                />
                <input
                  type="text"
                  placeholder="Achievement 2"
                  value={editData.achievement_2}
                  onChange={(e) => setEditData({ ...editData, achievement_2: e.target.value })}
                  className="upload-input"
                />
                <input
                  type="text"
                  placeholder="Achievement 3"
                  value={editData.achievement_3}
                  onChange={(e) => setEditData({ ...editData, achievement_3: e.target.value })}
                  className="upload-input"
                />
              </div>
            </div>
            <div className="upload-file-group">
              <label>Why I Photograph Nature</label>
              <textarea
                placeholder="Share your statement..."
                rows="4"
                value={editData.statement}
                onChange={(e) => setEditData({ ...editData, statement: e.target.value })}
                className="upload-textarea"
              />
            </div>
            <button type="submit" disabled={savingProfile} className="upload-submit-btn">
              {savingProfile ? "Saving..." : "Save Profile Changes"}
            </button>
          </form>
        </section>
      )}
    </>
  );
}

export default PhotographerStudios;
