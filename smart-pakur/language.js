// Keep the original interface strings so a visitor can switch without resetting a form.
const PakurLanguage = (() => {
  const languages = ['en', 'hi', 'bn', 'ur'];
  const picker = document.getElementById('language');
  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  const attributes = ['placeholder', 'title', 'aria-label', 'aria-roledescription', 'alt'];
  const excluded = 'script, style, option, textarea, [data-verbatim], [translate="no"]';
  let language = 'en';
  try {
    const saved = localStorage.getItem('smart-pakur.language');
    if (languages.includes(saved)) language = saved;
  } catch {}

  function text(source) {
    const key = pakurAliases.get(source) || source;
    const variants = pakurCopy.get(key);
    return variants && language !== 'en' ? variants[languages.indexOf(language) - 1] : key;
  }
  function number(value) {
    return new Intl.NumberFormat(language + '-IN', {useGrouping: false}).format(value);
  }
  function translate(raw, element) {
    const key = raw.trim().replace(/\s+/g, ' ');
    if (!key) return raw;
    let value = text(key);
    if (element.id === 'results' && /^\d+ contacts$/.test(key)) {
      const count = Number(key.split(' ')[0]);
      value = count === 1 ? text('1 contact') : text('{count} contacts').replace('{count}', number(count));
    } else if (element.id === 'progressText') {
      const progress = key.match(/^(\d+) \/ (\d+) complaints solved\.$/);
      if (progress) value = text('{solved} of {total} complaints solved.')
        .replace('{solved}', number(progress[1])).replace('{total}', number(progress[2]));
    } else if (element.id === 'slide') {
      value = key.replace(/\d+/g, n => number(n));
    } else if (['count','total','pending','solved'].includes(element.id) && /^\d+$/.test(key)) {
      value = number(key);
    } else if (element.matches('time[datetime]')) {
      const date = new Date(element.dateTime);
      if (Number.isFinite(+date)) value = date.toLocaleDateString(language + '-IN', {day:'numeric',month:'short',year:'numeric'});
    }
    return value === key ? raw : raw.replace(/\S[\s\S]*\S|\S/, () => value);
  }
  // The observer also covers asynchronously loaded contacts, receipts and report status updates.
  function paintText(node) {
    const element = node.parentElement;
    if (!element || element.closest(excluded)) return;
    const current = node.data;
    const previous = textSources.get(node);
    const source = previous && current === previous.display ? previous.source : current;
    const display = translate(source, element);
    textSources.set(node, {source, display});
    if (display !== current) node.data = display;
  }
  function paintAttributes(element) {
    if (element.closest('[data-verbatim]')) return;
    let sources = attributeSources.get(element);
    if (!sources) attributeSources.set(element, sources = {});
    for (const attr of attributes) {
      if (!element.hasAttribute(attr)) continue;
      const current = element.getAttribute(attr);
      const previous = sources[attr];
      const source = previous && current === previous.display ? previous.source : current;
      const display = text(source);
      sources[attr] = {source, display};
      if (display !== current) element.setAttribute(attr, display);
    }
  }
  function paint(root) {
    if (root.nodeType === Node.TEXT_NODE) return paintText(root);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    paintAttributes(root);
    if (root.matches(excluded)) return;
    const tree = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeType === Node.ELEMENT_NODE && node.matches(excluded) ?
          NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    for (let node = tree.nextNode(); node; node = tree.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) paintText(node);
      else paintAttributes(node);
    }
    // Only the label and placeholder of these native controls are translatable.
    root.querySelectorAll('select[aria-label], textarea[placeholder]').forEach(paintAttributes);
  }
  function apply() {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
    if (picker) picker.value = language;
    document.title = text('Smart Pakur · Civic reports');
    paint(document.body);
  }
  picker?.addEventListener('change', () => {
    if (!languages.includes(picker.value)) return;
    language = picker.value;
    try { localStorage.setItem('smart-pakur.language', language); } catch {}
    apply();
    window.dispatchEvent(new Event('pakurlanguagechange'));
  });
  // Native validation keeps focus on the missing field and uses the selected language.
  document.addEventListener('invalid', event => {
    const field = event.target;
    if (!field.validity?.valueMissing) return;
    const message = field.type === 'file' ? 'Choose a photo to continue.' :
      field.id === 'location' ? 'Enter a location.' : 'Kya theek hua, likhein.';
    field.setCustomValidity(text(message));
  }, true);
  const clearValidity = event => event.target.setCustomValidity?.('');
  document.addEventListener('input', clearValidity);
  document.addEventListener('change', clearValidity);
  window.addEventListener('pakurlanguagechange', () => {
    document.querySelectorAll('input,textarea').forEach(field => field.setCustomValidity(''));
  });
  apply();
  new MutationObserver(changes => {
    for (const change of changes) {
      if (change.type === 'childList') change.addedNodes.forEach(paint);
      else if (change.type === 'characterData') paintText(change.target);
      else paintAttributes(change.target);
    }
  }).observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes
  });
  return {text};
})();
