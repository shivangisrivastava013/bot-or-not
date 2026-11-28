// public/js/app.js
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Universal Network Bus (supports Socket.io AND static WebRTC / BroadcastChannel)
  const bus = new UniversalNetworkBus();
  bus.init('player');

  // Initialize Player and Host controllers
  const player = new PlayerClient(bus);
  const host = new HostClient(bus);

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

  // Handle URL parameters for quick joining or testing: ?pin=123456&name=Shivangi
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
