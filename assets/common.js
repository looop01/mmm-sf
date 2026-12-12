const q = new URLSearchParams(location.search);
const japanese = document.documentElement.lang === 'ja';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const menuButton = document.getElementById('mbtn');
const menu = document.getElementById('menu');

function setMenu(open, restoreFocus = true) {
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', open);
  menuButton.setAttribute('aria-label', japanese
    ? (open ? 'メニューを閉じる' : 'メニューを開く')
    : (open ? 'Close' : 'Menu'));
  menu.inert = !open;
  if (!open && restoreFocus && menu.contains(document.activeElement)) menuButton.focus();
}
menu.inert = true;
menu.setAttribute('aria-label', japanese ? 'サイトメニュー' : 'Menu');
menuButton.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false);
});
menu.querySelectorAll('a[aria-current="page"]').forEach(link => {
  link.addEventListener('click', event => { event.preventDefault(); setMenu(false); });
});

document.querySelectorAll('a.go').forEach(link => {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || reducedMotion.matches) return;
    event.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(() => location.assign(link.href), 350);
  });
});
addEventListener('pageshow', () => document.body.classList.remove('leaving'));
if (q.has('still')) document.body.classList.add('still');
if (q.has('menu')) setMenu(true);

const players = [...document.querySelectorAll('a[data-yt]')];
if (players.length) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.id = 'viewer';
  viewer.setAttribute('aria-label', japanese ? '動画プレーヤー' : 'Video');
  viewer.innerHTML = '<button type="button" class="mbtn" autofocus><span class="in-btn"><span>Close</span><i aria-hidden="true">+</i></span></button>'
    + '<iframe allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'
    + '<a class="viewer-external u" target="_blank" rel="noopener">Watch on YouTube ↗</a>';
  document.body.appendChild(viewer);
  const close = viewer.querySelector('button');
  const frame = viewer.querySelector('iframe');
  const external = viewer.querySelector('a');
  close.setAttribute('aria-label', japanese ? '動画プレーヤーを閉じる' : 'Close video player');
  if (japanese) external.setAttribute('aria-label', 'YouTubeで動画を見る（新しいタブ）');
  let trigger;
  function open(player, loadVideo = true, autoplay = true) {
    trigger = player;
    const params = new URLSearchParams({ autoplay: autoplay ? '1' : '0', rel: '0' });
    if (player.dataset.start) params.set('start', player.dataset.start);
    frame.title = player.getAttribute('aria-label');
    if (loadVideo) frame.src = 'https://www.youtube.com/embed/' + player.dataset.yt + '?' + params;
    external.href = player.href;
    document.body.classList.add('viewing');
    viewer.showModal();
    close.focus();
  }

  for (const player of players) {
    player.addEventListener('click', event => {
      if (location.protocol === 'file:' || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(player);
    });
  }
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    frame.removeAttribute('src');
    document.body.classList.remove('viewing');
    trigger?.focus();
  });
  if (q.has('reel')) open(players[0], q.get('reel') === 'load', false);
}
