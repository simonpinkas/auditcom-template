/*
 * AuditCom : relie la page aux données. Vous n'avez pas besoin de modifier ce
 * fichier. Tout se règle dans le HTML, voir le README.
 *
 * 1. Charge la liste des agences (serveur, ou data/exemple.json).
 * 2. Remplace {{valeur}} dans la page.
 * 3. Répète le contenu de chaque <template> pour chaque agence.
 * 4. Envoie le formulaire et lance le téléchargement de l'état du secteur.
 */
(() => {
  const SAMPLE = 'data/exemple.json';
  const PATIENCE_MS = 4000; // then show the sample while the server wakes up
  const PLACEHOLDER = /\{\{\s*([\w.]+)\s*\}\}/g;
  const isLocal = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);

  const source = (document.body.dataset.source || 'exemple').replace(/\/+$/, '');
  const useServer = /^https?:/.test(source);
  const warnings = new Set();
  let usingSample = true;

  // --- Data -----------------------------------------------------------------

  async function load(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url} : ${response.status}`);
    const { agencies } = await response.json();
    // Logo addresses are relative to the file they come from
    return agencies.map((agency) => ({
      ...agency,
      logo: agency.logo && new URL(agency.logo, response.url).href,
    }));
  }

  /** {{count}}, {{average.seo}}, {{min.seo}} and {{max.seo}} */
  function overall(agencies) {
    const values = { count: agencies.length, average: {}, min: {}, max: {} };
    for (const key of Object.keys(agencies[0] ?? {})) {
      const numbers = agencies.map((agency) => agency[key]).filter((value) => typeof value === 'number');
      if (!numbers.length) continue;
      values.average[key] = Math.round(numbers.reduce((sum, value) => sum + value, 0) / numbers.length);
      values.min[key] = Math.min(...numbers);
      values.max[key] = Math.max(...numbers);
    }
    return values;
  }

  // --- Placeholders ---------------------------------------------------------

  function replace(text, values, empty = '') {
    return text.replace(PLACEHOLDER, (whole, path) => {
      const value = path.split('.').reduce((object, key) => object?.[key], values);
      if (value === undefined || typeof value === 'object' && value !== null) {
        const names = Object.keys(values).filter((key) => typeof values[key] !== 'object' || values[key] === null);
        warnings.add(`${whole} n'existe pas. Valeurs disponibles ici : ${names.join(', ')}.`);
        return whole;
      }
      return value ?? empty;
    });
  }

  function fillAttribute(element, name, text, values) {
    // An empty value must still be a number for calc() in CSS
    const filled = replace(text, values, name === 'style' ? '0' : '');
    if (/^(href|src)$/.test(name) && (!filled || /^\s*(javascript|data):/i.test(filled))) element.removeAttribute(name);
    else element.setAttribute(name, filled);
  }

  /** Every text and attribute with a {{placeholder}}, outside <template>. */
  function findPlaceholders(root) {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let node = walker.currentNode; node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.data;
        if (text.includes('{{') && !node.parentElement?.closest('script, style')) {
          found.push((values) => { node.data = replace(text, values); });
        }
      } else if (node.attributes) {
        for (const { name, value } of [...node.attributes]) {
          if (value.includes('{{')) found.push((values) => fillAttribute(node, name, value, values));
        }
      }
    }
    return found;
  }

  // --- Lists ----------------------------------------------------------------

  /** data-sort="city" (A to Z, small to large) or data-sort="-seo" (reverse) */
  function sort(agencies, rule) {
    if (!rule) return agencies;
    const reverse = rule.startsWith('-');
    const key = reverse ? rule.slice(1) : rule;
    if (agencies.length && !(key in agencies[0])) warnings.add(`data-sort="${rule}" : « ${key} » n'existe pas.`);
    const compare = (a, b) => (typeof a === 'number' ? a - b : String(a).localeCompare(String(b), 'fr'));
    return [...agencies].sort((a, b) => {
      if (a[key] == null || b[key] == null) return (a[key] == null) - (b[key] == null);
      return reverse ? compare(b[key], a[key]) : compare(a[key], b[key]);
    });
  }

  /** data-filter="city=Lausanne" */
  function filter(agencies, rule) {
    if (!rule) return agencies;
    const [key, ...rest] = rule.split('=');
    const wanted = rest.join('=').trim().toLowerCase();
    return agencies.filter((agency) => String(agency[key.trim()] ?? '').toLowerCase() === wanted);
  }

  function findLists() {
    return [...document.querySelectorAll('[data-list]')].map((container) => {
      const template = container.querySelector('template');
      if (!template) {
        warnings.add('Un élément data-list ne contient pas de <template>.');
        return () => {};
      }
      let items = [];
      return (agencies, values) => {
        items.forEach((item) => item.remove());
        items = [];
        const { sort: sortRule, filter: filterRule, limit } = container.dataset;
        const chosen = sort(filter(agencies, filterRule), sortRule).slice(0, Number(limit) || undefined);
        chosen.forEach((agency, index) => {
          const copy = template.content.cloneNode(true);
          copy.querySelectorAll('[data-if]').forEach((element) => {
            if (agency[element.dataset.if] == null) element.remove();
          });
          const own = { ...values, ...agency, rank: index + 1, listCount: chosen.length };
          findPlaceholders(copy).forEach((fill) => fill(own));
          items.push(...copy.children);
          template.before(copy);
        });
      };
    });
  }

  // --- Status label ---------------------------------------------------------

  const statusHost = document.createElement('div');
  const statusRoot = statusHost.attachShadow({ mode: 'open' }); // out of reach of the page's CSS

  function showStatus(message) {
    warnings.forEach((warning) => console.warn(`AuditCom : ${warning}`));
    // Published pages only say when what they show isn't real
    if (!isLocal && !usingSample) {
      statusHost.remove();
      return;
    }
    statusRoot.innerHTML = `<style>
      details, p { position: fixed; z-index: 1000; left: 12px; bottom: 12px; max-width: min(420px, calc(100vw - 24px));
        box-sizing: border-box; margin: 0; padding: 6px 12px; border-radius: 6px; background: #111; color: #fff;
        font: 13px/1.5 system-ui, sans-serif; box-shadow: 0 0 0 1px #fff5; }
      summary { cursor: pointer; } ul { margin: 6px 0; padding-left: 18px; } .warn { background: #8a1c12; }
    </style>`;
    if (!isLocal || !warnings.size) {
      statusRoot.append(Object.assign(document.createElement('p'), { textContent: message }));
    } else {
      const details = Object.assign(document.createElement('details'), { className: 'warn' });
      const list = document.createElement('ul');
      list.append(...[...warnings].map((text) => Object.assign(document.createElement('li'), { textContent: text })));
      details.append(Object.assign(document.createElement('summary'), { textContent: `${warnings.size} problème(s) dans la page` }), list);
      statusRoot.append(details);
    }
    document.body.append(statusHost);
  }

  // --- Page -----------------------------------------------------------------

  const pagePlaceholders = findPlaceholders(document.body);
  const lists = findLists();

  function render(agencies, message) {
    warnings.clear();
    const values = overall(agencies);
    pagePlaceholders.forEach((fill) => fill(values));
    lists.forEach((fillList) => fillList(agencies, values));
    document.documentElement.classList.remove('is-loading');
    showStatus(message);
  }

  async function renderSample(reason) {
    if (!usingSample) return;
    try {
      const agencies = await load(SAMPLE);
      if (usingSample) render(agencies, reason);
    } catch (error) {
      console.error(error);
      warnings.add(location.protocol === 'file:'
        ? 'Ouvrez la page avec Live Server, pas en double-cliquant sur le fichier.'
        : `${SAMPLE} est introuvable ou contient une erreur.`);
      showStatus('Aucune donnée');
    }
  }

  async function start() {
    document.documentElement.classList.add('is-loading');
    if (!useServer) return renderSample("Données d'exemple (agences fictives)");

    const waiting = setTimeout(() => renderSample("Données d'exemple, en attendant le serveur"), PATIENCE_MS);
    try {
      const agencies = await load(`${source}/api/agencies`);
      clearTimeout(waiting);
      if (!agencies.length) return renderSample("Données d'exemple : le serveur ne contient pas encore d'agence");
      usingSample = false;
      render(agencies, `${agencies.length} agences chargées depuis le serveur`);
    } catch (error) {
      clearTimeout(waiting);
      console.warn(error);
      return renderSample("Données d'exemple : le serveur ne répond pas");
    }
  }

  // --- Form -----------------------------------------------------------------

  const form = document.querySelector('form[data-form="rapport"]');
  const output = form?.querySelector('[data-message]');

  function say(text, state) {
    if (!output) return;
    output.textContent = text;
    output.dataset.state = state;
  }

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (usingSample) {
      say("Le formulaire est bien rempli. Avec les données d'exemple, rien n'est téléchargé.", 'success');
      return;
    }
    const button = form.querySelector('button');
    if (button) button.disabled = true;
    say('Préparation du document…', 'loading');
    form.querySelectorAll('[aria-invalid]').forEach((field) => field.removeAttribute('aria-invalid'));
    try {
      const response = await fetch(`${source}/api/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      if (response.ok) {
        say('Merci ! Le téléchargement commence.', 'success');
        location.assign(new URL(result.downloadUrl, source));
        return;
      }
      const field = form.elements[result.field];
      if (field) {
        field.setAttribute('aria-invalid', 'true');
        field.focus();
      } else if (result.field && isLocal) {
        console.warn(`AuditCom : le formulaire n'a pas de champ name="${result.field}".`);
      }
      say(result.message, 'error');
    } catch (error) {
      console.error(error);
      say('Le serveur ne répond pas. Réessayez dans une minute.', 'error');
    } finally {
      if (button) button.disabled = false;
    }
  });

  start();
})();
