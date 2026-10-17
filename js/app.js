// Everything about the current version comes from update.json, the same file the app reads,
// so the page and the app can never disagree.
const at = (id) => document.getElementById(id);

function show(release) {
  const megabytes = (release.size / 1e6).toFixed(1);
  at('facts').textContent = `Version ${release.versionName} · ${megabytes} MB · Android 9 or newer`;
  at('sum').textContent = release.sha256;
  at('known').hidden = release.versionCode >= Number(at('known').dataset.fixedInBuild);
}

at('copy').addEventListener('click', async ({ currentTarget: button }) => {
  try {
    await navigator.clipboard.writeText(at('sum').textContent);
    button.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(at('sum')); // no clipboard access: at least mark it for copying by hand
    button.textContent = 'Press Ctrl+C';
  }
  setTimeout(() => { button.textContent = 'Copy'; }, 2000);
});

fetch('update.json', { cache: 'no-cache' })
  .then((answer) => (answer.ok ? answer.json() : Promise.reject(new Error(`update.json: ${answer.status}`))))
  .then(show)
  .catch((error) => {
    console.error(error);
    at('sum').textContent = 'Could not be loaded. Reload the page to try again.';
  });
