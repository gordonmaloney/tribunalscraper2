import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <a
          href="https://www.livingrent.org/"
          target="_blank"
          rel="noreferrer"
          className="site-footer-brand"
        >
          <img
            src="/brand-assets/living-rent-logo.png"
            alt="Living Rent logo"
            className="site-footer-logo"
          />
          <span className="site-footer-text">
            Built by members of Living Rent, Scotland&apos;s tenants&apos; and
            community union
          </span>
        </a>

        <div className="site-footer-right">
          <a
            href="https://www.livingrent.org/join"
            target="_blank"
            rel="noreferrer"
            className="site-footer-link"
          >
            Join Living Rent
          </a>

          <ul className="site-footer-social" aria-label="Social links">
            <li>
              <a
                href="https://www.instagram.com/living_rent/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="site-footer-icon-link"
              >
                IG
              </a>
            </li>
            <li>
              <a
                href="https://x.com/Living_Rent"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="site-footer-icon-link"
              >
                X
              </a>
            </li>
            <li>
              <a
                href="https://www.facebook.com/livingrentscotland/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="site-footer-icon-link"
              >
                FB
              </a>
            </li>
          </ul>

          <div className="site-footer-legal">
            <a
              href="https://www.livingrent.org/privacy"
              target="_blank"
              rel="noreferrer"
              className="site-footer-link"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
