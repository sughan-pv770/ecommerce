import React from 'react';
import { FiClock, FiPhone, FiMail } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-col">
          <h4>CUSTOMER CARE</h4>
          <div className="footer-care-item">
            <span className="footer-icon-circle"><FiClock /></span>
            <div>
              <strong>STORE HOURS</strong>
              <p>11:00 - 8:00, Monday - Saturday</p>
            </div>
          </div>
          <div className="footer-care-item">
            <span className="footer-icon-circle"><FiPhone /></span>
            <div>
              <strong>CALL US</strong>
              <p>9825390920</p>
            </div>
          </div>
          <div className="footer-care-item">
            <span className="footer-icon-circle"><FiMail /></span>
            <div>
              <strong>EMAIL US</strong>
              <p>shoppingzone980@gmail.com</p>
            </div>
          </div>
        </div>

        <div className="footer-col">
          <h4>HELP &amp; INFORMATION</h4>
          <ul className="footer-links">
            <li>Terms &amp; Conditions</li>
            <li>Privacy Policy</li>
            <li>Frequently Asked Questions</li>
            <li>Support</li>
            <li>Contact us</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>STAY CONNECTED</h4>
          <p className="footer-social-text">Follow us on social media and stay up to date.</p>
        </div>
      </div>

      <div className="footer-bottom">
        © 2026 shoppingzone. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
