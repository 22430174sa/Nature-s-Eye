import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import PhotoCard from '../component/PhotoCard';
import '../Style/Gallery.css';

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const endpoint = searchQuery
          ? `/photos?search=${encodeURIComponent(searchQuery)}`
          : '/photos';
        const res = await api.get(endpoint);
        setPhotos(res.data);
      } catch (err) {
        console.error("Failed to fetch photos:", err);
      }
    };
    fetchPhotos();
  }, [searchQuery]);

  return (
    <div className="gallery-page-container">
      <header className="gallery-heading-area">
        <h1>{searchQuery ? `Search Results for "${searchQuery}"` : "The Master Collection"}</h1>
        <p>Browse through every captured hidden wonder across all landscapes.</p>
      </header>

      <div className="gallery-layout-grid">
        {photos.length === 0 ? (
          <p>No photos found.</p>
        ) : (
          photos.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} showPhotographer={true} />
          ))
        )}
      </div>
    </div>
  );
}
