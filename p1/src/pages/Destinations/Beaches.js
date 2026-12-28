import { useState, useEffect } from "react";
import api from "../../api";
import PhotoCard from "../../component/PhotoCard";

function Beaches() {
  const [beaches, setBeaches] = useState([]);

  useEffect(() => {
    api.get('/photos?category=Beaches')
      .then(res => setBeaches(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>Beaches</h1>
      <div className="gallery">
        {beaches.map(photo => (
          <PhotoCard key={photo.id} photo={photo} showPhotographer={true} />
        ))}
      </div>
    </div>
  );
}

export default Beaches;
