const EVENT_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTFScPi57NXbQlw1VxL6i26yQWZI5RNPsOyh89IFL_bkeeMm7kmYD2XnsbAdCF_leXP6EX58IaYYk2l/pub?gid=0&single=true&output=csv';

const REQUIRED_EVENT_FIELDS = [
  'id',
  'tour',
  'artist',
  'date',
  'time',
  'city',
  'venue',
  'ticket_url',
  'source_url',
  'verified_at',
];

const eventList = document.querySelector('#event-list');
const eventState = document.querySelector('#event-state');

function setEventState(kind, message) {
  eventState.className = `event-state event-state--${kind}`;
  eventState.textContent = message;
  eventState.hidden = false;
  eventState.setAttribute('role', kind === 'error' ? 'alert' : 'status');
}

function validIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}

function validTicketUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      (url.hostname === 'ticketone.it' || url.hostname.endsWith('.ticketone.it'));
  } catch {
    return false;
  }
}

function validateEvents(rows, fields) {
  const missingFields = REQUIRED_EVENT_FIELDS.filter((field) => !fields.includes(field));
  if (missingFields.length) {
    throw new Error(`Colonne mancanti nel foglio: ${missingFields.join(', ')}.`);
  }

  const ids = new Set();
  return rows.map((row, index) => {
    const event = Object.fromEntries(
      REQUIRED_EVENT_FIELDS.map((field) => [field, String(row[field] ?? '').trim()]),
    );

    const emptyFields = REQUIRED_EVENT_FIELDS.filter((field) => !event[field]);
    if (emptyFields.length) {
      throw new Error(`La riga ${index + 2} è incompleta: ${emptyFields.join(', ')}.`);
    }
    if (ids.has(event.id)) {
      throw new Error(`L’identificativo “${event.id}” è ripetuto nel foglio.`);
    }
    if (!validIsoDate(event.date) || !validIsoDate(event.verified_at)) {
      throw new Error(`La riga ${index + 2} deve usare date nel formato AAAA-MM-GG.`);
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)) {
      throw new Error(`L’orario della riga ${index + 2} deve usare il formato HH:MM.`);
    }
    if (!validTicketUrl(event.ticket_url) || !validTicketUrl(event.source_url)) {
      throw new Error(`I link TicketOne della riga ${index + 2} non sono validi.`);
    }

    ids.add(event.id);
    return event;
  });
}

function addText(parent, tagName, className, value) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

function addTicketLink(parent, url, label, className = '') {
  const link = document.createElement('a');
  link.className = className;
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  parent.append(link);
}

function renderEvent(event) {
  const article = document.createElement('article');
  article.className = 'event-card';

  const date = document.createElement('div');
  date.className = 'event-date';
  date.setAttribute('aria-label', event.date);
  const [year, month, day] = event.date.split('-');
  date.append(document.createTextNode(`${day}.${month}`));
  addText(date, 'small', '', year);
  article.append(date);

  const details = document.createElement('div');
  addText(details, 'p', 'eyebrow', event.tour);
  addText(details, 'h3', '', event.city);
  addText(details, 'p', '', `${event.venue} · ore ${event.time}`);
  article.append(details);

  const links = document.createElement('div');
  links.className = 'event-card-links';
  addTicketLink(links, event.source_url, 'Fonte: TicketOne ↗', 'event-source');
  addTicketLink(links, event.ticket_url, 'Biglietti ↗', 'button button-red');
  article.append(links);

  return article;
}

function renderEvents(rows) {
  eventList.replaceChildren(...rows.map(renderEvent));
}

function loadEvents() {
  eventList.replaceChildren();
  setEventState('loading', 'Caricamento delle date del tour…');

  if (!window.Papa) {
    setEventState('error', 'Il servizio di lettura del calendario non è disponibile. Riprova più tardi.');
    return;
  }

  window.Papa.parse(EVENT_CSV_URL, {
    download: true,
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
    complete(results) {
      try {
        if (results.errors.length) {
          throw new Error('Il foglio non è stato letto correttamente.');
        }

        const rows = validateEvents(results.data, results.meta.fields ?? []);
        if (!rows.length) {
          setEventState('empty', 'Al momento non ci sono date in programma.');
          return;
        }

        rows.sort((a, b) => a.date.localeCompare(b.date));
        renderEvents(rows);
        setEventState('loaded', `${rows.length} date del tour disponibili.`);
      } catch (error) {
        console.error('Calendario Lazza:', error);
        setEventState('error', 'Non riusciamo a mostrare il calendario. Controlla il foglio e riprova più tardi.');
      }
    },
    error(error) {
      console.error('Calendario Lazza:', error);
      setEventState('error', 'Non riusciamo a caricare le date. Riprova più tardi.');
    },
  });
}

loadEvents();
