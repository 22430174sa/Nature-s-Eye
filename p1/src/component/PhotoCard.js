import { useEffect, useState } from "react";
import '../Style/PhotoCard.css';

function PhotoCard({ photo, showPhotographer = false, minimal = false }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedPhotos = JSON.parse(localStorage.getItem("savedPhotos")) || [];
   setSaved(savedPhotos.some(id => String(id) === String(photo.id)));
  }, [photo.id]);

  const handleSave = (e) => {
  e.stopPropagation();

  let savedPhotos = JSON.parse(
    localStorage.getItem("savedPhotos") || "[]"
  );

  if (saved) {
    savedPhotos = savedPhotos.filter(
      id => String(id) !== String(photo.id)
    );
  } else {
    savedPhotos.push(photo.id);
  }

  localStorage.setItem("savedPhotos", JSON.stringify(savedPhotos));
  window.dispatchEvent(new Event("savedPhotosUpdated"));
  setSaved(!saved);
};

  return (
    <div className={`photo-card ${minimal ? "minimal-card" : ""}`}>
      <div className="photo-image-wrapper">
        <img src={photo.image} alt={photo.title} className="card-image" />
        <button
          className={`heart-icon-btn ${saved ? "saved" : ""}`}
          onClick={handleSave}
          aria-label="Save photo"
        >
          {saved ? "💚" : "🤍"}
        </button>
      </div>

      {!minimal && (
        <div className="photo-card-content">
          <h3>{photo.title}</h3>
          <p className="photo-description">{photo.description}</p>

          {showPhotographer && (
            <p className="photo-photographer">
              📷 Captured by: <span>{photo.photographer}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default PhotoCard;
