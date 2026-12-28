import React from 'react';
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa';
import '../Style/Footer.css';

function Footer() {
  return (
    <footer className="footer-section">
      <div className="footer-container">
        <div className="footer-info">
          <p className="footer-text">
            &copy; <span className="footer-brand">Nature's Eye</span>. All rights reserved.
          </p>
        </div>

        <div className="footer-socials">
          <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="social-link">
            <FaFacebookF size={18} />
          </a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="social-link">
            <FaInstagram size={20} />
          </a>
          <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter" className="social-link">
            <FaTwitter size={19} />
          </a>
          <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="social-link">
            <FaYoutube size={21} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
