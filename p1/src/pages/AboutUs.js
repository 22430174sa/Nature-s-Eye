import React, { useState, useEffect } from "react";
import api from "../api";
import "../Style/About.css";

const AboutUs = () => {
  const [sections, setSections] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin")
      .then((res) => {
        setSections(res.data.content || {});
      })
      .catch((err) => console.error("Error loading About Us content:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="about-container"><p>Loading...</p></div>;
  if (!sections) return null;

  const featureItems = (sections.about_features?.body_text || "")
    .split("\n")
    .filter((line) => line.trim() !== "");

  return (
    <div className="about-container">
      <div className="about-top">
        <h1>{sections.about_header?.title}</h1>
        <p>{sections.about_header?.subtitle}</p>
      </div>

      <div className="about-content">
        <h2>{sections.about_who?.title}</h2>
        <p>{sections.about_who?.body_text}</p>

        <h2>{sections.about_mission?.title}</h2>
        <p>{sections.about_mission?.body_text}</p>

        <h2>{sections.about_features?.title}</h2>
        <ul>
          {featureItems.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>

        <h2>{sections.about_vision?.title}</h2>
        <p>{sections.about_vision?.body_text}</p>

        <div className="about-footer">
          {sections.about_footer?.title}
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
