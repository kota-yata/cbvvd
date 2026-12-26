const video = document.querySelector('#play');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
function syncPlayback() {
  video.autoplay = !reduced.matches;
  if (reduced.matches) video.pause();
  else video.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
}
reduced.addEventListener('change', syncPlayback);
syncPlayback();

const copy = document.querySelector('#copy');
const statusText = copy.querySelector('span');
let restore;
copy.addEventListener('click', async () => {
  const bib = document.querySelector('#bib');
  try {
    await navigator.clipboard.writeText(bib.textContent);
    statusText.textContent = 'Copied';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren(bib);
    statusText.textContent = 'Text selected';
  }
  clearTimeout(restore);
  restore = setTimeout(() => { statusText.textContent = 'Copy'; }, 2200);
});
