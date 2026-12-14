const video = document.querySelector('video');
const track = document.querySelector('.track');
const label = track.firstElementChild;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Older mobile Safari can rubber-band even with overflow hidden.
document.addEventListener('touchmove', event => {
  if (event.touches.length === 1 && event.cancelable) event.preventDefault();
}, { passive: false });

function fillTrack() {
  const step = Math.round(parseFloat(getComputedStyle(track).fontSize) * 7.25);
  const count = Math.ceil(track.clientWidth / step) + 3;
  const secondsPerLabel = 2.34;

  // Each label travels independently and resets beyond the clipped edges.
  track.style.setProperty('--step', step + 'px');
  track.style.setProperty('--end', (count - 2) * step + 'px');
  track.style.setProperty('--duration', count * secondsPerLabel + 's');
  while (track.childElementCount < count) {
    track.append(label.cloneNode(true));
  }
  while (track.childElementCount > count) {
    track.lastElementChild.remove();
  }
  Array.from(track.children).forEach((item, index) => {
    item.style.animationDelay = -index * secondsPerLabel + 's';
  });
}

function updateBackground() {
  if (reducedMotion.matches) {
    video.pause();
    return;
  }
  if (!video.paused || document.hidden) return;
  video.muted = true;
  video.play().catch(error => {
    if (error.name === 'NotAllowedError') {
      document.addEventListener('click', updateBackground, { once: true });
    }
  });
}

function syncIntro() {
  const root = document.documentElement.classList;
  if (!root.contains('pending-video')) return;

  function showFrame() {
    if (!root.contains('waiting')) root.add('late-video');
    root.remove('waiting', 'pending-video');
  }

  if (video.requestVideoFrameCallback) {
    video.requestVideoFrameCallback(showFrame);
  } else if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    showFrame();
  } else {
    video.addEventListener('loadeddata', showFrame, { once: true });
  }
}

syncIntro();
fillTrack();
new ResizeObserver(fillTrack).observe(track);
reducedMotion.addEventListener('change', updateBackground);
document.addEventListener('visibilitychange', updateBackground);
window.addEventListener('pageshow', updateBackground);
updateBackground();
