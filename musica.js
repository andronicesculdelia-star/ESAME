(() => {
  const APPLE_ARTIST_ID = '327850974';
  const CALLBACK_NAME = 'okZzalaAppleCatalogCallback';
  const state = document.querySelector('#apple-catalog-state');
  const list = document.querySelector('#apple-catalog');
  let timeoutId;
  let script;

  function setState(kind, message) {
    state.className = `api-state api-state--${kind}`;
    state.textContent = message;
    state.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  }

  function safeAppleUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' &&
        (url.hostname === 'music.apple.com' || url.hostname === 'itunes.apple.com')
        ? url.href
        : '';
    } catch {
      return '';
    }
  }

  function safeArtworkUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' &&
        (url.hostname.endsWith('.mzstatic.com') || url.hostname.endsWith('.apple.com'))
        ? url.href
        : '';
    } catch {
      return '';
    }
  }

  function formatYear(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : String(date.getUTCFullYear());
  }

  function createReleaseCard(release) {
    const card = document.createElement('article');
    card.className = 'api-release-card';

    const appleUrl = safeAppleUrl(release.collectionViewUrl);
    const artworkUrl = safeArtworkUrl(release.artworkUrl100);
    if (!appleUrl || !artworkUrl) return null;

    const coverLink = document.createElement('a');
    coverLink.className = 'api-release-cover-link';
    coverLink.href = appleUrl;
    coverLink.target = '_blank';
    coverLink.rel = 'noopener noreferrer';
    coverLink.setAttribute('aria-label', `Apri ${release.collectionName} su Apple Music`);

    const image = document.createElement('img');
    image.src = artworkUrl;
    image.alt = `Copertina di ${release.collectionName}`;
    image.loading = 'lazy';
    coverLink.append(image);

    const title = document.createElement('h3');
    title.textContent = release.collectionName;

    const meta = document.createElement('p');
    meta.className = 'api-release-meta';
    meta.textContent = [release.artistName, formatYear(release.releaseDate)]
      .filter(Boolean)
      .join(' · ');

    const link = document.createElement('a');
    link.className = 'button button-red';
    link.href = appleUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Ascolta su Apple Music ↗';

    card.append(coverLink, meta, title, link);
    return card;
  }

  function finish() {
    window.clearTimeout(timeoutId);
    if (script) script.remove();
    try {
      delete window[CALLBACK_NAME];
    } catch {
      window[CALLBACK_NAME] = undefined;
    }
  }

  function renderCatalog(response) {
    finish();

    if (!response || !Array.isArray(response.results)) {
      setState('error', 'Il catalogo Apple Music non ha restituito dati validi.');
      return;
    }

    const releases = response.results
      .filter((item) => item.wrapperType === 'collection' &&
        Number(item.artistId) === Number(APPLE_ARTIST_ID) &&
        item.collectionType === 'Album' &&
        item.collectionName && item.collectionViewUrl && item.artworkUrl100)
      .sort((a, b) => String(b.releaseDate).localeCompare(String(a.releaseDate)))
      .slice(0, 6);

    const cards = releases.map(createReleaseCard).filter(Boolean);
    if (!cards.length) {
      setState('empty', 'Al momento non sono disponibili uscite da mostrare.');
      return;
    }

    list.replaceChildren(...cards);
    setState('loaded', `${cards.length} uscite dal catalogo Apple Music.`);
  }

  function loadCatalog() {
    const url = new URL('https://itunes.apple.com/lookup');
    url.searchParams.set('id', APPLE_ARTIST_ID);
    url.searchParams.set('entity', 'album');
    url.searchParams.set('limit', '200');
    url.searchParams.set('country', 'IT');
    url.searchParams.set('callback', CALLBACK_NAME);

    window[CALLBACK_NAME] = renderCatalog;
    script = document.createElement('script');
    script.src = url.href;
    script.async = true;
    script.onerror = () => {
      finish();
      setState('error', 'Non riusciamo a caricare il catalogo Apple Music. Riprova più tardi.');
    };

    timeoutId = window.setTimeout(() => {
      finish();
      setState('error', 'Il catalogo Apple Music sta impiegando troppo tempo a rispondere.');
    }, 12000);

    document.head.append(script);
  }

  loadCatalog();
})();
