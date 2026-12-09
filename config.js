// Public API configuration (never store secrets or database credentials here).
// Automatically uses localhost:3000 during local development, or Render in production.
const isLocalhost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);

window.APP_CONFIG = {
  apiBaseUrl: isLocalhost
    ? 'http://localhost:3000'
    : 'https://afterschool-m01030169.onrender.com',
};
