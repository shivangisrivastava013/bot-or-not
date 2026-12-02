// public/js/app.js
document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Universal Network Bus (supports authoritative Socket.IO Backend + P2P fallback)
  const bus = new UniversalNetworkBus();

  // Initialize Player and Host controllers BEFORE bus.init so initial connect/disconnect events are captured
  const player = new PlayerClient(bus);
  const host = new HostClient(bus);

  await bus.init('player');

  // How to play modal logic
  const howToPlayBtn = document.getElementById('howToPlayBtn');
  const howToPlayModal = document.getElementById('howToPlayModal');
  const closeHowToPlayBtn = document.getElementById('closeHowToPlayBtn');
  const dismissRulesBtn = document.getElementById('dismissRulesBtn');

  if (howToPlayBtn && howToPlayModal) {
    howToPlayBtn.addEventListener('click', () => {
      howToPlayModal.classList.add('open');
    });
    closeHowToPlayBtn.addEventListener('click', () => {
      howToPlayModal.classList.remove('open');
    });
    dismissRulesBtn.addEventListener('click', () => {
      howToPlayModal.classList.remove('open');
    });
  }

  // Handle URL parameters for quick joining or testing: ?pin=123456&name=Shivangi&server=https://...
  const params = new URLSearchParams(window.location.search);
  if (params.get('pin')) {
    const pinInput = document.getElementById('pinInput');
    if (pinInput) pinInput.value = params.get('pin');
  }
  if (params.get('name')) {
    const nameInput = document.getElementById('nameInput');
    if (nameInput) nameInput.value = params.get('name');
  }
  if (params.get('host') === '1' || params.get('mode') === 'organizer') {
    const hostDrawer = document.getElementById('hostDrawer');
    if (hostDrawer) hostDrawer.classList.add('open');
  }
});
