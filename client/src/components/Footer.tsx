export default function Footer() {
  return (
    <footer class="footer">
      <div class="container footer-container">
        <div class="footer-brand">
          <span class="brand-icon">+</span>
          <span class="brand-text">MedConnect</span>
        </div>
        <p class="footer-text">
          &copy; {new Date().getFullYear()} MedConnect Hospital. All rights reserved. Built as a university course project.
        </p>
        <div class="footer-links">
          <a href="#" class="footer-link">About Us</a>
          <a href="#" class="footer-link">Privacy Policy</a>
          <a href="#" class="footer-link">Terms of Service</a>
          <a href="#" class="footer-link">Contact</a>
        </div>
      </div>
    </footer>
  );
}
