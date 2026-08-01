(function () {
  var BACKEND_URL = document.currentScript.getAttribute('data-backend') || '';
  if (!BACKEND_URL) {
    console.warn('TrafficPulse beacon: set data-backend="https://your-backend-url" on the script tag');
    return;
  }

  function getSessionId() {
    var key = 'tp_session_id';
    var id = sessionStorage.getItem(key);
    if (!id) {
      id = 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem(key, id);
    }
    return id;
  }

  function send() {
    var payload = {
      path: window.location.pathname,
      referrer: document.referrer,
      sessionId: getSessionId()
    };
    fetch(BACKEND_URL.replace(/\/$/, '') + '/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(function () {});
  }

  send();
  // Re-ping periodically so a session shows as "active" while the tab stays open
  setInterval(send, 20000);
})();
