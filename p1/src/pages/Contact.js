import React, { useState, useEffect } from "react";
import api from "../api";
import "../Style/Contact.css";

const Contact = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin")
      .then((res) => {
        setContent(res.data.content?.contact_us || null);
      })
      .catch((err) => console.error("Error loading Contact content:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="contact-container"><p>Loading...</p></div>;
  if (!content) return null;

  return (
    <div className="contact-container">
      <div className="contact-top">
        <h1>{content.title}</h1>
      </div>

      <div className="contact-content">
        <p className="contact-body">{content.body_text}</p>

        {content.subtitle && (
          <div className="contact-email-box">
            <strong>Email: </strong>
            <a href={`mailto:${content.subtitle}`} className="contact-email-link">
              {content.subtitle}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Contact;
