// Play the original silent clips once when the reader reaches them.
// A manual pause always wins, including after scroll, tab or preference changes.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const video of document.querySelectorAll('figure video')) {
    const button = video.closest('figure').querySelector('figcaption button');
    const label = video.id === 'welcome-film' ? 'the welcome screen' : 'the photo library';
    let automatic = true;
    let inView = false;
    let failed = false;
    function updateLabel() {
      const state = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
      button.textContent = state;
      button.setAttribute('aria-label', state + ' ' + label + ' film');
    }
    function play() {
      if (video.ended) video.currentTime = 0;
      video.play().catch(error => {
        if (error.name !== 'AbortError') {
          automatic = false;
          updateLabel();
        }
      });
    }
    function update() {
      if (failed) return;
      if (!inView || document.hidden) video.pause();
      else if (automatic && !reduced.matches && !video.ended) play();
    }
    function unavailable() {
      failed = true;
      button.hidden = true;
      if (video.closest('.sk-mac')) video.hidden = true;
    }
    if (video.error) { unavailable(); continue; }
    video.addEventListener('error', unavailable);
    for (const event of ['play','pause','ended']) video.addEventListener(event, updateLabel);
    button.addEventListener('click', () => {
      automatic = false;
      if (video.paused) play();
      else video.pause();
    });
    video.controls = false;
    button.hidden = false;
    video.hidden = false;
    updateLabel();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.intersectionRatio >= .45;
        update();
      }, {threshold:[0,.45]}).observe(video);
    }
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', () => {
      if (reduced.matches) video.pause();
      else update();
    });
  }
})();
