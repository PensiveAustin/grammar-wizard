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
  return r ? `${r.subject}, ${r.grade_level} ${r.section}` : 'Unknown';
};
const sectionOf = r => [r.grade_level, r.section].filter(Boolean).join(' ');
const field = (name, placeholder) => el('input', null, { name, placeholder, required: true });
function picker(options) {
  const s = el('select', null, { name: 'room', required: true });
  options.forEach(([value, text]) => s.append(el('option', text, { value })));
  return s;
}

const views = {
  subjects: {
    title: 'Subjects', head: ['Grade', 'Section', 'Subject'],
    fetch: () => rooms,
    cells: r => [r.grade_level, r.section, r.subject],
    form: () => [field('grade', 'Grade 10'), field('section', 'Aristotle'), field('subject', 'Subject name'), el('button', 'Add subject')],
    save: f => run(db.from('classrooms').insert({ name: f.subject.trim(), subject: f.subject.trim(), grade_level: f.grade.trim(), section: f.section.trim() }), 'Subject added'),
    actions: r => [['Rename', () => rename(r)], ['Delete', () => remove(r)]],
  },
  codes: {
    title: 'Section codes', head: ['Code', 'Section', 'Times used', 'Status'],
    fetch: () => run(db.from('classroom_invite_codes').select().order('created_at', { ascending: false })),
    cells: c => { const r = rooms.find(x => x.id === c.classroom_id); return [c.code, r ? sectionOf(r) : '', c.use_count, c.is_active ? 'On' : 'Off']; },
    form: () => {
      const sections = new Map(rooms.map(r => [sectionOf(r), r.id]));
      return [picker([...sections].map(([name, id]) => [id, name])), el('button', 'Create code', { disabled: !sections.size })];
    },
    save: f => run(db.from('classroom_invite_codes').insert({ classroom_id: f.room }), 'Code created'),
    actions: c => [
      ['Copy', () => navigator.clipboard.writeText(c.code).then(() => toast('Code copied'), () => toast('Select the code and copy it'))],
      [c.is_active ? 'Turn off' : 'Turn on', async () => { if (await run(db.from('classroom_invite_codes').update({ is_active: !c.is_active }).eq('id', c.id), 'Code updated')) show(view); }],
    ],
  },
  posts: {
    title: 'Announcements', head: ['Title', 'Message', 'Subject'],
    fetch: () => run(db.from('classroom_posts').select().eq('kind', 'announcement').order('created_at', { ascending: false })),
    cells: p => [p.title, p.body, roomName(p.classroom_id)],
    form: () => [picker(rooms.map(r => [r.id, roomName(r.id)])), field('title', 'Title'), el('textarea', null, { name: 'body', placeholder: 'Message', rows: 3 }), el('button', 'Post announcement', { disabled: !rooms.length })],
    save: f => run(db.from('classroom_posts').insert({ classroom_id: f.room, kind: 'announcement', title: f.title.trim(), body: f.body.trim() }), 'Announcement posted'),
    actions: p => [['Delete', async () => { if (await confirmIt(`Delete “${p.title}”?`) && await run(db.from('classroom_posts').delete().eq('id', p.id), 'Announcement deleted')) show(view); }]],
  },
  students: {
    title: 'Students', head: ['Name', 'Email', 'Section'],
    fetch: () => run(db.from('profiles').select().eq('role', 'student').order('full_name')),
    cells: s => [s.full_name, s.email, sectionOf(s)],
  },
};

async function rename(r) {
  const name = prompt('New subject name', r.subject)?.trim();
  if (name && await run(db.from('classrooms').update({ subject: name, name }).eq('id', r.id), 'Subject renamed')) show(view);
}
async function remove(r) {
  const codes = await run(db.from('classroom_invite_codes').select('id').eq('classroom_id', r.id));
  if (!codes) return;
  // Students joined through this subject's code would lose their section.
  if (codes.length) return toast('This subject holds a section code, so it cannot be deleted. Rename it instead.');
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
  const all = await run(db.from('classrooms').select().order('grade_level').order('section').order('subject'));
  if (!all || view !== name) return;
  rooms = all;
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
