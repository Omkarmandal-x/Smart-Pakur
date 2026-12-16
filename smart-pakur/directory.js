let category = 'Sabhi';
const groups = ['Helplines','Police','Hospitals','Ambulances'];
function renderDirectory() {
  const container = document.getElementById('contacts');
  container.replaceChildren();
  const translate = value => typeof PakurLanguage === 'undefined' ? value : PakurLanguage.text(value);
  const normalize = value => value.toLocaleLowerCase().replace(/[০-৯०-९۰-۹٠-٩]/g, digit => {
    for (const zero of ['০','०','۰','٠']) {
      const n = digit.charCodeAt(0) - zero.charCodeAt(0);
      if (n >= 0 && n <= 9) return String(n);
    }
    return digit;
  });
  const query = normalize(document.getElementById('search').value.trim());
  const matches = directory.filter(item => {
    if (category !== 'Sabhi' && category !== item.group) return false;
    const fields = [item.name, item.group, item.purpose];
    return normalize([...fields, ...fields.map(translate), item.number, item.number.replaceAll(' ','')].join(' ')).includes(query);
  });
  for (const group of groups) {
    const subset = matches.filter(item => item.group === group);
    if (!subset.length) continue;
    const heading = document.createElement('h3');
    heading.textContent = group;
    const grid = document.createElement('div');
    grid.className = 'directory-grid';
    for (const item of subset) {
      const card = document.createElement('article');
      card.className = 'contact';
      const name = document.createElement('strong');
      name.textContent = item.name;
      const phone = document.createElement('a');
      phone.className = 'phone';
      phone.href = 'tel:'+item.number.replaceAll(' ','');
      phone.textContent = item.number;
      phone.setAttribute('aria-label',translate(item.name)+' · '+item.number);
      const purpose = document.createElement('small');
      purpose.textContent = item.purpose;
      const link = document.createElement('a');
      link.className = 'source';
      link.href = item.source;
      link.rel = 'noreferrer';
      link.target = '_blank';
      link.textContent = 'Official listing ↗';
      card.append(name,phone,purpose,link);
      grid.append(card);
    }
    container.append(heading,grid);
  }
  document.getElementById('results').textContent = matches.length ? matches.length+' contacts' : 'Koi match nahi mila. Dusra naam ya category chunein.';
}
const filters = document.getElementById('filters');
for (const group of ['Sabhi',...groups]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = group;
  button.setAttribute('aria-pressed',group === category);
  button.addEventListener('click',() => {
    category = group;
    for (const option of filters.children) option.setAttribute('aria-pressed', option === button);
    renderDirectory();
  });
  filters.append(button);
}
document.getElementById('search').addEventListener('input',renderDirectory);
renderDirectory();

window.addEventListener('pakurlanguagechange',renderDirectory);
