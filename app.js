// The publishable key is safe to ship. Security comes from the database rules.
const db = supabase.createClient('https://kdasibietyoudoxvlwib.supabase.co', 'sb_publishable_uyZpWl0SQlhW2UUGCLZFog_2CozBO90');
const $ = id => document.getElementById(id);
let view = 'subjects', rows = [], rooms = [], timer;

function toast(text) {
  $('toast').textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').textContent = '', 5000);
}
function el(tag, text, props) {
  const node = Object.assign(document.createElement(tag), props);
  if (text != null) node.textContent = text;
  return node;
}
const confirmIt = text => new Promise(done => {
  const box = $('ask');
  $('askText').textContent = text;
  box.returnValue = 'no';
  box.onclose = () => done(box.returnValue === 'yes');
  box.showModal();
});
async function run(query, message) {
  const { data, error } = await query;
  if (error) { toast(error.message); return null; }
  if (message) toast(message);
  return data ?? true;
}
const roomName = id => {
  const r = rooms.find(x => x.id === id);
  return r ? `${r.subject}, ${r.grade_level}` : 'Unknown';
};
const GRADES = ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'];
const field = (name, placeholder) => el('input', null, { name, placeholder, required: true });
function picker(options, name = 'room') {
  const s = el('select', null, { name, required: true });
  options.forEach(([value, text]) => s.append(el('option', text, { value })));
  return s;
}

const views = {
  subjects: {
    title: 'Subjects', head: ['Grade', 'Subject'],
    fetch: () => rooms,
    cells: r => [r.grade_level, r.subject],
    form: () => [picker(GRADES.map(g => [g, g]), 'grade'), field('subject', 'Subject name'), el('button', 'Add subject')],
    save: f => run(db.from('classrooms').insert({ name: f.subject.trim(), subject: f.subject.trim(), grade_level: f.grade, section: '' }), 'Subject added'),
    actions: r => [['Rename', () => rename(r)], ['Delete', () => remove(r)]],
  },
  codes: {
    title: 'Grade codes', head: ['Code', 'Grade', 'Times used', 'Status'],
    fetch: () => run(db.from('classroom_invite_codes').select().order('created_at', { ascending: false })),
    cells: c => { const r = rooms.find(x => x.id === c.classroom_id); return [c.code, r ? r.grade_level : '', c.use_count, c.is_active ? 'On' : 'Off']; },
    form: () => {
      const grades = new Map(rooms.map(r => [r.grade_level, r.id]));
      return [picker([...grades].map(([name, id]) => [id, name])), el('button', 'Create code', { disabled: !grades.size })];
    },
    save: f => run(db.from('classroom_invite_codes').insert({ classroom_id: f.room }), 'Code created'),
    actions: c => [
      ['Copy', () => navigator.clipboard.writeText(c.code).then(() => toast('Code copied'), () => toast('Select the code and copy it'))],
      [c.is_active ? 'Turn off' : 'Turn on', async () => { if (await run(db.from('classroom_invite_codes').update({ is_active: !c.is_active }).eq('id', c.id), 'Code updated')) show(view); }],
    ],
  },
  posts: {
    title: 'Modules and messages', head: ['Type', 'Title', 'Message', 'Subject', 'Files'],
    fetch: () => run(db.from('classroom_posts').select().in('kind', ['module', 'announcement']).order('created_at', { ascending: false })),
    cells: p => [p.kind === 'module' ? 'Module' : 'Announcement', p.title, p.body, roomName(p.classroom_id), (p.attachments ?? []).map(a => a.name).join(', ')],
    form: () => [picker(rooms.map(r => [r.id, roomName(r.id)])), picker([['module', 'Module'], ['announcement', 'Announcement']], 'kind'), field('title', 'Title'), el('textarea', null, { name: 'body', placeholder: 'Message', rows: 3 }), el('input', null, { type: 'file', multiple: true }), el('button', 'Post', { disabled: !rooms.length })],
    save: post,
    actions: p => [['Delete', () => removePost(p)]],
  },
  students: {
    title: 'Students', head: ['Name', 'Email', 'Grade'],
    fetch: () => run(db.from('profiles').select().eq('role', 'student').order('full_name')),
    cells: s => [s.full_name, s.email, s.grade_level],
  },
};

async function post(f) {
  const files = [...$('add').querySelector('[type=file]').files], attachments = [];
  if (files.length) toast('Uploading...');
  for (const [i, file] of files.entries()) {
    const path = `${f.room}/${Date.now()}_${i}_${file.name.replace(/[^\w.-]/g, '_')}`;
    if (!await run(db.storage.from('modules').upload(path, file))) break;
    attachments.push({ name: file.name, path });
  }
  const ok = attachments.length === files.length && await run(db.from('classroom_posts').insert({ classroom_id: f.room, kind: f.kind, title: f.title.trim(), body: f.body.trim(), attachments }), 'Posted');
  if (!ok && attachments.length) await db.storage.from('modules').remove(attachments.map(a => a.path));
  return ok;
}
async function removePost(p) {
  if (!await confirmIt(`Delete “${p.title}”?`) || !await run(db.from('classroom_posts').delete().eq('id', p.id), 'Post deleted')) return;
  const paths = (p.attachments ?? []).map(a => a.path);
  if (paths.length) await run(db.storage.from('modules').remove(paths));
  show(view);
}
async function rename(r) {
  const name = prompt('New subject name', r.subject)?.trim();
  if (name && await run(db.from('classrooms').update({ subject: name, name }).eq('id', r.id), 'Subject renamed')) show(view);
}
async function remove(r) {
  const codes = await run(db.from('classroom_invite_codes').select('id').eq('classroom_id', r.id));
  if (!codes) return;
  // Students joined through this subject's code would lose their grade.
  if (codes.length) return toast('This subject holds the grade code, so it cannot be deleted. Rename it instead.');
  if (await confirmIt(`Delete ${r.subject} and its posts?`) && await run(db.from('classrooms').delete().eq('id', r.id), 'Subject deleted')) show(view);
}
function draw() {
  const v = views[view], q = $('search').value.toLowerCase();
  const head = el('tr');
  [...v.head, ''].forEach(h => head.append(el('th', h)));
  const body = el('tbody');
  rows.filter(r => v.cells(r).join(' ').toLowerCase().includes(q)).forEach(r => {
    const tr = el('tr'), last = el('td');
    v.cells(r).forEach(c => tr.append(el('td', c)));
    v.actions?.(r).forEach(([label, fn]) => last.append(el('button', label, { className: 'quiet', onclick: fn })));
    tr.append(last); body.append(tr);
  });
  if (!body.children.length) {
    const tr = el('tr');
    tr.append(el('td', q ? 'No matches.' : 'Nothing here yet.', { colSpan: v.head.length + 1 }));
    body.append(tr);
  }
  const thead = el('thead'); thead.append(head);
  $('list').replaceChildren(thead, body);
}
async function show(name) {
  view = name;
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === name));
  const all = await run(db.from('classrooms').select().eq('is_active', true).order('subject'));
  if (!all || view !== name) return;
  rooms = all.sort((a, b) => String(a.grade_level).localeCompare(String(b.grade_level), undefined, { numeric: true }));
  const v = views[name], data = await v.fetch();
  if (!data || view !== name) return;
  rows = data;
  $('heading').textContent = v.title;
  $('add').replaceChildren(...(v.form?.() ?? []));
  draw();
}
async function start() {
  const { data: { session } } = await db.auth.getSession();
  let admin = false;
  if (session) {
    const me = await run(db.from('profiles').select('role').eq('id', session.user.id).maybeSingle());
    admin = me?.role === 'admin';
    if (!admin) { await db.auth.signOut(); toast('This account is not an admin.'); }
  }
  $('login').hidden = admin;
  $('app').hidden = !admin;
  if (admin) show('subjects');
}
$('login').onsubmit = async e => {
  e.preventDefault();
  const { error } = await db.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
  if (error) return toast(error.message);
  e.target.reset(); start();
};
$('add').onsubmit = async e => {
  e.preventDefault();
  const button = e.submitter; button.disabled = true;
  if (await views[view].save(Object.fromEntries(new FormData(e.target)))) await show(view);
  else button.disabled = false;
};
$('out').onclick = async () => { await db.auth.signOut(); location.reload(); };
$('search').oninput = draw;
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { $('search').value = ''; show(b.dataset.view); });
start();
