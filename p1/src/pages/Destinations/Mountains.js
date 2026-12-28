import { useState, useEffect } from "react";
import api from "../../api";
import PhotoCard from "../../component/PhotoCard";

function Mountains() {
  const [mountains, setMountains] = useState([]);

  useEffect(() => {
    api.get('/photos?category=Mountains')
      .then(res => setMountains(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>Mountains</h1>
      <div className="gallery">
        {mountains.map(photo => (
          <PhotoCard key={photo.id} photo={photo} showPhotographer={true} />
        ))}
      </div>
    </div>
  );
}

export default Mountains;
