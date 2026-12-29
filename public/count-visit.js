(() => {
  if (location.hostname !== 'arcanapair.com' || location.hash.includes('invite=') ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
  const script = document.createElement('script');
  script.src = 'https://plausible.shipsolo.io/js/script.js';
  script.setAttribute('data-domain', 'arcanapair.com');
  script.defer = true;
  script.referrerPolicy = 'origin';
  document.head.appendChild(script);
})();
