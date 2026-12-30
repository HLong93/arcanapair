(() => {
  const field = id => document.getElementById(id);
  let preview = field('preview');
  const code = field('code');
  const credit = field('credit');
  const status = field('status');
  function update() {
    const theme = field('theme').value;
    const width = ({ '280': 280, '320': 320 })[field('width').value] ?? 400;
    const height = field('height').value === '544' ? 544 : 448;
    const attribution = field('attribution').value;
    const options = new URLSearchParams();
    if (theme === 'dark' || theme === 'light') options.set('theme', theme);
    if (attribution === 'link' || attribution === 'none') options.set('credit', 'off');
    const path = '/embed/daily-arcana/' + (options.size ? '#' + options : '');
    // A new browsing context clears the old reflection even on fragment-only changes.
    const frame = preview.cloneNode(false);
    frame.src = path;
    frame.width = String(width);
    frame.height = String(height);
    frame.style.maxWidth = width + 'px';
    preview.replaceWith(frame);
    preview = frame;
    credit.hidden = attribution !== 'link';
    const src = 'https://arcanapair.com' + path.replaceAll('&', '&amp;');
    code.value = `<iframe src="${src}" title="Daily Arcana reflection using birth month and day" width="${width}" height="${height}" style="display:block;width:100%;max-width:${width}px;border:0" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts" credentialless></iframe>`
      + (credit.hidden ? '' : '\n<p><a href="https://arcanapair.com/" rel="nofollow noopener noreferrer" target="_blank">Powered by ArcanaPair</a></p>');
    status.textContent = '';
  }
  document.querySelector('.settings').addEventListener('change', update);
  field('copy').addEventListener('click', async () => {
    const snippet = code.value;
    try {
      await navigator.clipboard.writeText(snippet);
      if (snippet === code.value) status.textContent = 'Copied. Paste into a Custom HTML block.';
    } catch {
      code.focus();
      code.select();
      status.textContent = 'Select the code and press Ctrl/Cmd+C, or touch and hold to copy.';
    }
  });
  update();
})();
