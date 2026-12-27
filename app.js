const $ = s => document.querySelector(s);
const e = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => new Date().toISOString().slice(0, 10);
const CV = ['Education','Technical skills','Projects','Certifications','Experience','Languages'];
const DEFAULT = {
  settings: {site_title:'Ibtihal Noui', name:'Ibtihal Noui', title:'Computer Science Student', intro:'Add a short introduction.', education:'Add your education.', interests:'Add your interests.', personality:'Describe your personality.', goals:'Add your professional goals.', cv_intro:'My education, skills and projects.', cv_about:'Add your personal introduction.', email:'', footer:'', logo:'logo.png', photo:'', cv_pdf:''},
  skills: ['Java','C','Python','HTML','CSS','JavaScript','SQL','Prolog'].map((name, i) => ({name, pos:i})),
  socials: [], cv: [], photos: [], posts: [], categories: []
};
// field = [name, type, options]
const F = {
  settings: [...['site_title','name','title'].map(n => [n,'text']), ...['intro','education','interests','personality','goals','cv_intro','cv_about'].map(n => [n,'area']), ['email','email'], ['phone','text'], ['photo','file','image/png,image/jpeg,image/webp'], ['logo','file','image/png,image/svg+xml,image/webp'], ['cv_pdf','file','application/pdf']],
  skills: [['name','text'],['icon','text'],['pos','number']],
  socials: [['label','text'],['url','url'],['pos','number']],
  cv: [['title','text'],['link','url_optional'],['section','select',CV],['details','area'],['pos','number']],
  photos: [['image','file','image/png,image/jpeg,image/webp'],['date','date'],['category','cat','photo'],['home','select',['yes','no']]],
  posts: [['title','text'],['status','select',['draft','published']],['date','date'],['category','cat','blog'],['cover','file','image/png,image/jpeg,image/webp'],['summary','area'],['body','rich']],
  categories: [['name','text'],['type','select',['blog','photo']]]
};
let db, D;
const store = (mode, fn) => new Promise((ok, no) => { const t = db.transaction('s', mode), r = fn(t.objectStore('s')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); });
const save = () => store('readwrite', s => s.put(D, 'site8')).catch(() => alert('Could not save. Browser storage may be full or blocked.'));
const sorted = k => [...D[k]].sort((a, b) => (a.pos || 0) - (b.pos || 0));

// keeps only simple formatting in article bodies
function clean(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  doc.body.querySelectorAll('*').forEach(n => {
    if (/^(SCRIPT|STYLE|IFRAME|OBJECT)$/.test(n.tagName)) return n.remove();
    if (!/^(P|DIV|BR|H2|H3|B|STRONG|I|EM|UL|OL|LI|A|IMG|PRE|CODE)$/.test(n.tagName)) return n.replaceWith(...n.childNodes);
    [...n.attributes].forEach(a => {
      const ok = (n.tagName === 'A' && a.name === 'href' && /^(https?:|mailto:)/i.test(a.value)) || (n.tagName === 'IMG' && a.name === 'src' && /^(https:|data:image\/)/i.test(a.value));
      if (!ok) n.removeAttribute(a.name);
    });
  });
  return doc.body.innerHTML;
}
const read = file => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
async function load(file, accept) {
  if (!accept.split(',').includes(file.type) || file.size > 8e6) throw Error(`${file.name}: wrong file type or larger than 8 MB.`);
  const url = await read(file);
  return url;
}

const ICONS = {Java:'J', C:'C', Python:'P', HTML:'H', CSS:'#', JavaScript:'JS', SQL:'S', Prolog:'?-'};
const links = () => {
  const s = D.settings, a = (url, text) => `<a href="${e(url)}" target="_blank" rel="noopener">${e(text)}</a>`;
  return `<div class="contacts">${s.email ? `<p>Email: ${a('mailto:' + s.email, s.email)}</p>` : ''}${sorted('socials').filter(l => /^(https?:|mailto:)/i.test(l.url)).map(l => `<p>${e(l.label)}: ${a(l.url, l.url.replace(/^(https?:\/\/|mailto:)/i, ''))}</p>`).join('')}${s.phone ? `<p>Phone: ${e(s.phone)}</p>` : ''}</div>`;
};
const chips = () => `<ul class="chips">${sorted('skills').map(k => `<li><i>${e(k.icon || ICONS[k.name] || (k.name || '?')[0])}</i>${e(k.name)}</li>`).join('')}</ul>`;
const travel = () => {
  const r = D.photos.filter(p => p.image && p.home !== 'no').sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 3);
  const cards = r.length ? r.map(p => `<figure><img class="thumb zoom" tabindex="0" src="${e(p.image)}" alt="Photo"><figcaption>${e(p.date)}</figcaption></figure>`) : Array(3).fill('<figure><div class="thumb">No photo yet</div></figure>');
  return `<section class="card full"><div class="row"><h2>Travel photos</h2><a class="btn" href="#photos">View All Photos</a></div><div class="travel">${cards.join('')}</div></section>`;
};
const pages = {
  home: s => `<div class="bento"><section class="card skills"><h1>Skills</h1>${chips()}</section>
    <section class="card dark me"><div class="who">${s.photo ? `<img class="avatar" src="${e(s.photo)}" alt="">` : '<div class="avatar">No photo</div>'}<div><h2>${e(s.name)}</h2><p><b>${e(s.title)}</b></p></div></div>${s.intro ? `<p>${e(s.intro)}</p>` : ''}</section>
    <section class="card about"><h2>About me</h2>${['education','interests','personality','goals'].map(k => `<h3>${k[0].toUpperCase() + k.slice(1)}</h3>${k === 'interests' ? `<ul class="tags">${(s[k] || '').split(/[,\n]/).filter(x => x.trim()).map(x => `<li>${e(x.trim())}</li>`).join('')}</ul>` : `<p class="pre">${e(s[k])}</p>`}`).join('')}</section>
    <section class="card pink cvc"><h2>My CV</h2><p>${e(s.cv_intro)}</p><a class="btn" href="#cv">View CV</a></section>
    <section class="card dark con"><h2>Contact and links</h2>${links()}</section>${travel()}</div>`,
  cv: s => `<section class="card"><h1>${e(s.name)}</h1><p><b>${e(s.title)}</b></p><p class="pre">${e(s.cv_about)}</p>${s.cv_pdf ? `<button class="btn" id="view">View PDF</button> <a class="btn" href="${e(s.cv_pdf)}" download="CV.pdf">Download PDF</a>` : ''}</section>` +
    CV.map(n => { const r = sorted('cv').filter(x => x.section === n); return `<section class="card"><h2>${n}</h2>${n === 'Technical skills' ? chips() : r.length ? '' : '<p>Nothing added yet.</p>'}${r.map(x => `<h3>${/^https?:/i.test(x.link) ? `<a href="${e(x.link)}" target="_blank" rel="noopener">${e(x.title)}</a>` : e(x.title)}</h3><p class="pre">${e(x.details)}</p>`).join('')}</section>`; }).join(''),
  photos: (s, c) => list('photos', c),
  blog: (s, c) => list('posts', c),
  post: (s, id) => { const p = D.posts.find(x => x.id === id); return p ? `<article class="card read">${p.status === 'draft' ? '<p class="flash">Draft preview.</p>' : ''}<h1>${e(p.title)}</h1><small>${e(p.date)} ${e(p.category)}</small>${p.cover ? `<img src="${e(p.cover)}" alt="">` : ''}${clean(p.body)}</article>` : '<p>Article not found.</p>'; },
  contact: () => `<section class="card dark read"><h1>Contact</h1>${links()}</section>`,
  edit: (s, key, id) => {
    const top = `<p class="links">${Object.keys(F).map(k => `<a href="#edit/${k}">${k}</a>`).join('')}</p><p><button class="btn" id="export">Export data.js</button> <button class="btn" data-confirm id="reset">Discard changes in this browser</button></p>`;
    if (!F[key]) return top + '<section class="card"><h1>Editor</h1><p>Changes are saved in this browser. To show them to visitors, export data.js and replace the file in your site folder.</p></section>';
    if (key !== 'settings' && !id) return top + `<h1>${key}</h1><p><a class="btn" href="#edit/${key}/new">Add new</a></p>${key === 'photos' ? '<label class="card">Upload several photos<input type="file" id="bulk" multiple accept="image/png,image/jpeg,image/webp"></label>' : ''}` +
      sorted(key).map(x => `<section class="card row"><b>${e(x.title || x.name || x.label || x.date)} <small>${e(x.status)}</small></b><span><a class="btn" href="#edit/${key}/${x.id}">Edit</a> ${key === 'posts' ? `<a class="btn" href="#post/${x.id}">Preview</a> ` : ''}<button class="btn" data-confirm data-del="${x.id}">Delete</button></span></section>`).join('');
    const d = key === 'settings' ? s : D[key].find(x => x.id === id) || {date: today()};
    return top + `<form class="card" id="edit"><h1>${key}</h1>${F[key].map(([n, t, o]) => {
      const v = d[n] ?? '', title = n === 'pos' ? 'Display order' : n.replace('_', ' ');
      if (t === 'rich') return `<div class="row">${[['formatBlock','h2','Heading'],['bold','','Bold'],['italic','','Italic'],['insertUnorderedList','','List'],['createLink','','Link'],['formatBlock','pre','Code']].map(([c, a, l]) => `<button type="button" class="btn" data-cmd="${c}" data-arg="${a}">${l}</button>`).join('')}<label>Insert image<input type="file" id="img" accept="image/png,image/jpeg,image/webp"></label></div><div id="body" contenteditable>${clean(v)}</div>`;
      let f = `<input type="${t === 'url_optional' ? 'url' : t}" name="${n}" value="${e(v)}" ${['title','name','label','url'].includes(n) ? 'required' : ''}>`;
      if (t === 'area') f = `<textarea name="${n}" rows="4">${e(v)}</textarea>`;
      if (t === 'select' || t === 'cat') f = `<select name="${n}">${(t === 'cat' ? ['', ...D.categories.filter(c => c.type === o).map(c => c.name)] : o).map(x => `<option ${x === v ? 'selected' : ''}>${e(x)}</option>`).join('')}</select>`;
      if (t === 'file') f = `<input type="file" name="${n}" accept="${o}">${v ? `<span>A file is saved. <input type="checkbox" name="remove_${n}"> Remove</span>` : ''}`;
      return `<label>${title}${f}</label>`;
    }).join('')}<button class="btn">Save</button></form>`;
  }
};
function list(key, cat) {
  const blog = key === 'posts', all = sorted(key).filter(x => !blog || x.status === 'published').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const cats = [...new Set(all.map(x => x.category).filter(Boolean))], page = blog ? 'blog' : 'photos';
  const rows = all.filter(x => !cat || x.category === cat);
  return `<h1>${blog ? 'Blog' : 'Photos'}</h1><p class="links"><a href="#${page}">All</a>${cats.map(c => `<a href="#${page}/${encodeURIComponent(c)}">${e(c)}</a>`).join('')}</p><div class="grid">${rows.map(r => { const img = blog ? r.cover : r.image; if (!blog) return `<figure class="card shot">${r.image ? `<img class="thumb zoom" tabindex="0" src="${e(r.image)}" alt="Photo">` : ''}<figcaption>${e(r.date)}</figcaption></figure>`; return `<article class="card">${img ? `<img class="thumb ${blog ? '' : 'zoom'}" tabindex="0" src="${e(img)}" alt="${e(r.title)}">` : '<div class="thumb">No image yet</div>'}<h3>${e(r.title)}</h3><small>${e(r.date)} ${e(r.category)} ${e(r.location)}</small><p>${e(blog ? r.summary : r.description)}</p>${blog ? `<a class="btn" href="#post/${r.id}">Read more</a>` : ''}</article>`; }).join('') || `<article class="card"><div class="thumb">${blog ? 'No posts yet' : 'Your photos will appear here'}</div></article>`}</div>`;
}

function render() {
  const [page = 'home', a, b] = location.hash.slice(1).split('/').map(decodeURIComponent), s = D.settings, p = pages[page] ? page : 'home';
  document.title = s.site_title;
  const nav = list => `<div>${list.map(([k, t]) => `<a href="#${k}" class="${k === p || (k === 'blog' && p === 'post') ? 'on' : ''}">${t}</a>`).join('')}</div>`;
  $('#nav').innerHTML = nav([['home','Home'],['cv','CV'],['photos','Photos']]) + `<a class="brand" href="#home" aria-label="Home">${s.logo ? `<img src="${e(s.logo)}" alt="Logo">` : ''}</a>` + nav([['blog','Blog'],['contact','Contact']]);
  $('#main').innerHTML = pages[p](s, a, b); scrollTo(0, 0);
}

document.addEventListener('click', async ev => {
  const t = ev.target;
  if (t.matches('.zoom')) { $('#box img').src = t.src; $('#box').showModal(); }
  if (t.id === 'view') window.open(URL.createObjectURL(await (await fetch(D.settings.cv_pdf)).blob()));
  if (t.dataset.cmd) {
    $('#body').focus();
    let arg = t.dataset.arg;
    if (t.dataset.cmd === 'createLink') arg = prompt('Link address (https://…). Select the link text first.');
    if (arg !== null) document.execCommand(t.dataset.cmd, false, arg);
  }
  if ('confirm' in t.dataset && !t.dataset.ok) { t.dataset.ok = 1; t.textContent = 'Click again to confirm'; return; }
  if (t.dataset.del) { const k = location.hash.split('/')[1]; D[k] = D[k].filter(x => x.id !== t.dataset.del); await save(); render(); }
  if (t.id === 'reset') { await store('readwrite', s => s.delete('site8')); location.reload(); }
  if (t.id === 'export') {
    const out = {...D, posts: D.posts.filter(p => p.status === 'published')};
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['window.SITE = ' + JSON.stringify(out) + ';'], {type: 'text/javascript'}));
    a.download = 'data.js'; a.click();
  }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('.zoom')) ev.target.click(); });
document.addEventListener('change', async ev => {
  const t = ev.target;
  try {
    if (t.id === 'img' && t.files[0]) { const url = await load(t.files[0], t.accept); $('#body').insertAdjacentHTML('beforeend', `<img src="${url}" alt="">`); }
    if (t.id === 'bulk') {
      for (const f of t.files) D.photos.push({id: crypto.randomUUID(), title: f.name.replace(/\.\w+$/, ''), image: await load(f, t.accept), date: today()});
      await save(); render();
    }
  } catch (err) { alert(err.message); }
});
document.addEventListener('submit', async ev => {
  const form = ev.target;
  if (form.method === 'dialog') return;
  ev.preventDefault();
  const [, key, id] = location.hash.slice(1).split('/');
  const old = key === 'settings' ? D.settings : D[key].find(x => x.id === id);
  const d = {...(old || {id: crypto.randomUUID()})};
  try {
    for (const [n, t, o] of F[key]) {
      if (t === 'rich') d[n] = clean($('#body').innerHTML);
      else if (t === 'file') { const f = form.elements[n].files[0]; if (f) d[n] = await load(f, o); else if (form.elements['remove_' + n]?.checked) d[n] = ''; }
      else d[n] = form.elements[n].value.trim();
      if (t === 'url_optional' && d[n] && !/^https?:/i.test(d[n])) throw Error('Links must start with https://');
      if (t === 'url' && !/^(https?:|mailto:)/i.test(d[n])) throw Error('Links must start with https://, http:// or mailto:');
    }
  } catch (err) { return alert(err.message); }
  if (key === 'settings') D.settings = d;
  else {
    if (key === 'categories' && old) D[d.type === 'blog' ? 'posts' : 'photos'].forEach(x => { if (x.category === old.name) x.category = d.name; });
    D[key] = old ? D[key].map(x => x.id === id ? d : x) : [...D[key], d];
  }
  await save();
  if (key === 'settings') { render(); alert('Saved.'); } else location.hash = `edit/${key}`;
});

(async () => {
  D = structuredClone(window.SITE || DEFAULT);
  D.skills.forEach((x, i) => x.id ||= 's' + i);
  try {
    db = await new Promise((ok, no) => { const r = indexedDB.open('portfolio', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    D = await store('readonly', s => s.get('site8')) || D;
  } catch { }
  // add English once to content already saved in this browser
  if (!D.addedEnglish) {
    const ar = D.cv.find(x => x.title === 'Arabic');
    if (ar && !D.cv.some(x => x.title === 'English')) D.cv.push({id:'en', section:'Languages', title:'English', details:'', pos:Number(ar.pos || 0) + 0.5});
    D.addedEnglish = true;
  }
  addEventListener('hashchange', render); render();
})();
