'use strict';

const $ = selector => document.querySelector(selector);
const icons = {
  database: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0m0 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  activity: 'M2 12h5l3-9 4 18 3-9h5',
  check: 'm5 12 5 5L20 6',
  plus: 'M12 5v14m-7-7h14',
  x: 'm6 6 12 12M6 18 18 6',
  chat: 'M5 18a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H10l-5 3z',
  library: 'M4 4v16M8 4v16m4-14v14m3-16 5 16',
  panel: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M9 4v16',
  cpu: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  chevron: 'm9 6 6 6-6 6',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2c-1 .7-2 1-2 2.8m0 3h.01',
  moon: 'M20.8 14A9.1 9.1 0 0 1 10 3.2 9.1 9.1 0 1 0 20.8 14Z',
  sun: 'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  clip: 'm9 13 7-7a3 3 0 0 1 4.3 4.2L11 19.5a5 5 0 0 1-7.1-7.1l9-9M7 15l9-9',
  mic: 'M9 5a3 3 0 1 1 6 0v7a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3',
  up: 'M12 20V4m-7 7 7-7 7 7',
  summary: 'M6 3h9l4 4v14H5V3zm3 6h4m-4 4h6m-6 4h4',
  compare: 'M3 6h7v13H3zm11-2h7v13h-7z',
  bulb: 'M9 17c0-3-4-3.5-4-8a7 7 0 0 1 14 0c0 4.5-4 5-4 8Zm1 4h4',
  lock: 'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2',
  upload: 'M12 16V3M6 9l6-6 6 6M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  search: 'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0m-2 5 6 6',
  refresh: 'M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6m6 5a9 9 0 0 1-16 4l-2-3m0 6v-6h6',
  pdf: 'M6 2h8l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM14 2v6h5M9 12h6m-6 4h5',
  image: 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 18l5-5 3 3 5-6 5 5M10 8a1.5 1.5 0 1 0-3 0 1.5 1.5 0 1 0 3 0',
  audio: 'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
  trash: 'M3 6h18m-12 0V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
  copy: 'M8 8h13v13H8zM3 16V3h13',
  speaker: 'M3 9h4l5-4v14l-5-4H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
};

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', icons[name] || icons.summary);
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function button(label, action, symbol, className = '') {
  const node = element('button', className, className === 'icon' ? '' : label);
  node.type = 'button';
  node.title = label;
  if (className === 'icon') node.setAttribute('aria-label', label);
  if (symbol) node.prepend(icon(symbol));
  node.onclick = action;
  return node;
}

document.querySelectorAll('[data-icon]').forEach(node => node.prepend(icon(node.dataset.icon)));

let toastTimer;
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 4600);
}

async function request(path, options) {
  const response = await fetch('/api/' + path, options);
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(typeof data?.detail === 'string' ? data.detail : 'Server error (' + response.status + ')');
  }
  return data;
}

const dialog = $('dialog');
function setDialogContent(title, body, actions) {
  $('#dialog-title').textContent = title;
  $('#dialog-body').replaceChildren(body);
  $('#dialog-actions').replaceChildren(...actions);
}
function showDialog(title, body, ...actions) {
  closePassages();
  setDialogContent(title, body, actions);
  dialog.showModal();
  $('#dismiss').focus();
}

function confirmAction(title, text, label, action, danger = false) {
  showDialog(title, text,
    button('Cancel', () => dialog.close(), null, 'outline'),
    button(label, () => { dialog.close(); action(); }, null, danger ? 'primary danger' : 'primary'));
}

function facts(rows) {
  const list = element('dl');
  for (const [label, value] of rows) {
    const row = element('div');
    row.append(element('dt', '', label), element('dd', '', value));
    list.append(row);
  }
  return list;
}

// Workspace navigation
const mobile = matchMedia('(max-width: 860px)');
const question = $('#question');
let view = 'chat';
function menu(open) {
  document.body.classList.toggle('menu', open);
  $('#shade').hidden = !open;
  $('main').inert = open;
  $('#sidebar-toggle').setAttribute('aria-expanded', mobile.matches ? open : !document.body.classList.contains('collapsed'));
  if (open) $('#close-sidebar').focus();
}

function closeMenu() {
  menu(false);
  $('#sidebar-toggle').focus();
}

$('#sidebar-toggle').onclick = () => {
  if (!mobile.matches) document.body.classList.toggle('collapsed');
  menu(mobile.matches);
};
$('#shade').onclick = $('#close-sidebar').onclick = closeMenu;
mobile.onchange = () => menu(false);
menu(false);

function navigate(next) {
  if (next !== 'chat') {
    closePassages();
    stopVoice(false);
    stopSpeech();
  }
  view = next;
  if (document.body.classList.contains('menu')) closeMenu();
  document.querySelectorAll('.view').forEach(panel => { panel.hidden = panel.id !== view; });
  document.querySelectorAll('aside [data-view]').forEach(node => {
    if (node.dataset.view === view) node.setAttribute('aria-current', 'page');
    else node.removeAttribute('aria-current');
  });
  $('#view-title').textContent = $('#' + view).getAttribute('aria-label');
  if (view === 'library') loadFiles();
  if (view === 'system') checkStatus();
}

document.querySelectorAll('[data-view]').forEach(node => {
  node.onclick = () => navigate(node.dataset.view);
});
function updateTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const label = dark ? 'Use light mode' : 'Use dark mode';
  $('#theme').replaceChildren(icon(dark ? 'sun' : 'moon'));
  $('#theme').setAttribute('aria-label', label);
  $('#theme').title = label;
}
$('#theme').onclick = () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch {}
  updateTheme();
  drawTerrain();
};
updateTheme();

$('#help').onclick = () => {
  const content = element('div');
  content.append('Add PDFs, images, or WAV files to the source library. Attaching an image in chat uses it for that question only. Voice questions are sent separately.',
    facts([['Focus question', 'Ctrl / ⌘ + K'], ['Send', 'Enter'], ['New line', 'Shift + Enter'], ['Close panel', 'Esc']]),
    'This chat lasts until you start a new one or refresh. Check answers against the retrieved passages.');
  showDialog('Help and shortcuts', content);
};
document.addEventListener('keydown', event => {
  if (dialog.matches(':modal')) return;
  if (event.key === 'Escape') {
    if (recording) stopVoice(false);
    else if (passageButton) closePassages(true);
    else if (document.body.classList.contains('menu')) closeMenu();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    navigate('chat');
    question.focus();
  }
});

// Readiness and indexing
let system = {status: 'loading'};
let ingest = {status: 'idle'};
let files = null;
let filesError = '';
let busy = false;
let uploading = false;
let recording = null;
let requestingMic = false;
let imageFile = null;
let checkTimer;
let checking = false;
const stepNames = {
  embeddings: 'Embeddings', database: 'Search index',
  llm_ensemble: 'Ollama clients', whisper: 'Voice transcription', vision: 'Image analysis',
};

for (const location of document.querySelectorAll('.locations dd')) {
  const copy = button('Copy ' + location.previousElementSibling.textContent, async () => {
    try {
      await navigator.clipboard.writeText(location.textContent);
      copy.replaceChildren(icon('check'));
      setTimeout(() => copy.replaceChildren(icon('copy')), 1400);
    } catch { notify('Select the path to copy it manually.'); }
  }, 'copy', 'icon');
  location.after(copy);
}

function refreshState() {
  const ready = system.status === 'ready';
  const running = ingest.status === 'running';
  const error = system.status === 'error';
  const empty = files?.length === 0;
  const indexed = system.index_loaded ?? system.db_exists;
  const noVision = ready && system.vision_model === null;
  const status = error ? 'System unavailable' : !ready ? 'Starting models' : running ? 'Indexing' :
    ingest.status === 'error' ? 'Index failed' : noVision ? 'Vision unavailable' : 'System ready';
  $('#status').dataset.state = error || ingest.status === 'error' ? 'error' : ready && !running && !noVision ? 'ready' : 'loading';
  $('#status span').textContent = status;
  const showIndex = ready && (running || ingest.status === 'error');
  const action = showIndex ? 'View search index' : 'View system details';
  $('#status').setAttribute('aria-label', status + '. ' + action);
  $('#status').title = status + ' · ' + action;
  $('#status').onclick = () => navigate(showIndex ? 'library' : 'system');
  $('#failure').hidden = !error;
  $('#failure').textContent = system.error_message || 'Could not start the local models.';
  $('#steps').replaceChildren();
  for (const [key, label] of Object.entries(stepNames)) {
    let value = system.steps?.[key] || 'pending';
    if (key === 'database' && ready) value = running ? 'updating' : indexed ? 'ready' : 'empty';
    if (key === 'vision') value = ready ? (system.vision_model ? 'ready' : 'unavailable') :
      system.steps?.whisper === 'ready' ? 'loading' : 'pending';
    if (error && value === 'loading') value = 'failed';
    const row = element('div');
    const detail = element('dd', '', value.charAt(0).toUpperCase() + value.slice(1));
    detail.dataset.state = value;
    row.append(element('dt', '', label), detail);
    $('#steps').append(row);
  }
  $('#server').textContent = location.host;
  $('#vision').textContent = ready ? system.vision_model || 'Unavailable' : 'Waiting for startup';
  $('#data-path').textContent = system.data_folder || 'Unavailable';
  $('#db-path').textContent = system.db_path || 'Unavailable';
  document.querySelectorAll('.locations button').forEach(control => {
    control.disabled = control.previousElementSibling.textContent === 'Unavailable';
  });
  $('#check').classList.toggle('checking', checking);
  const started = ingest.timestamp ? new Date(ingest.timestamp * 1000).toLocaleTimeString() : '';
  $('#index-info').textContent = running ? (ingest.phase || 'Updating the search index…') + (started ? ' · Started ' + started : '') :
    (ingest.message || (indexed ? 'Index loaded' : ready ? 'No index loaded' : 'Waiting for startup')) +
    (started ? ' · Last run ' + started : '');
  $('#index-info').classList.toggle('error', ingest.status === 'error');
  const notice = error ? 'Startup failed. View system details' :
    !ready ? 'Starting local models. View progress' :
    noVision && imageFile ? 'Image analysis is unavailable. View system details' :
    running ? 'Updating the index. View progress' :
    ingest.status === 'error' ? 'Index update failed. View details' :
    empty ? 'Add sources to ask your first question' :
    ready && !indexed ? 'Build the search index to start asking questions' : '';
  $('#notice').textContent = notice;
  $('#notice').hidden = !notice;
  $('#notice').onclick = () => navigate(!ready || noVision && imageFile ? 'system' : 'library');
  const blocked = !ready || running || uploading || empty || !indexed || busy || recording !== null || requestingMic || (noVision && !!imageFile);
  $('#send').disabled = blocked;
  $('#mic').disabled = blocked || !!imageFile || !!question.value.trim();
  $('#mic').title = imageFile || question.value.trim() ? 'Clear the draft to ask by voice' : 'Ask by voice';
  $('#attach').disabled = busy || requestingMic || !!recording;
  $('#new-chat').disabled = busy || !!recording || requestingMic;
  $('#rebuild').disabled = $('#drop').disabled = $('#add-source').disabled = !ready || running || uploading || busy || !!recording;
  $('#rebuild').disabled ||= !files?.length;
  document.querySelectorAll('#files .icon').forEach(node => { node.disabled = $('#drop').disabled; });
}

async function checkStatus() {
  if (checking) return;
  checking = true;
  clearTimeout(checkTimer);
  $('#check').disabled = true;
  $('#check').classList.add('checking');
  const previous = system.status;
  try {
    system = await request('status');
    if (previous !== system.status || filesError) loadFiles();
  } catch {
    system = {status: 'error', error_message: 'Could not reach the local server. Start the assistant and check again.'};
  } finally {
    checking = false;
    $('#check').disabled = false;
    refreshState();
    checkTimer = setTimeout(checkStatus, system.status === 'ready' ? 30000 : 2500);
  }
}
$('#check').onclick = checkStatus;

async function pollIngest() {
  try {
    const next = await request('ingest/status');
    const finished = next.status !== 'running' && (ingest.status === 'running' || next.timestamp !== ingest.timestamp);
    ingest = next;
    if (finished) {
      checkStatus();
      loadFiles();
    }
    refreshState();
  } catch { /* The startup poll reports disconnections. */ }
  setTimeout(pollIngest, 2000);
}

$('#rebuild').onclick = () => confirmAction('Rebuild search index?',
  'The assistant will replace the index using all supported files in the source library. Chat will pause during the rebuild.',
  'Rebuild', async () => {
    try {
      ingest = await request('ingest', {method: 'POST'});
      refreshState();
    } catch (err) { notify(err.message); }
  });


// Source library
const fileSize = bytes => bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.ceil(bytes / 1024) + ' KB';
let sortKey = 'name';
let order = 1;
const sortButtons = document.querySelectorAll('[data-sort]');
for (const control of sortButtons) {
  control.onclick = () => {
    const key = control.dataset.sort;
    order = key === sortKey ? -order : key === 'name' ? 1 : -1;
    sortKey = key;
    renderList();
  };
}

function inspect(file) {
  const body = facts([
    ['Type', file.type === 'pdf' ? 'PDF' : file.type],
    ['Size', fileSize(file.size)],
    ['Modified', new Date(file.modified * 1000).toLocaleString()],
  ]);
  showDialog(file.name, body,
    button('Show in library', () => {
      dialog.close();
      $('#search').value = file.name;
      $('#filter').value = '';
      navigate('library');
      renderList();
      $('#search').focus();
    }, 'library', 'outline'));
}

function renderList() {
  const filter = $('#filter').value;
  const term = $('#search').value.trim().toLowerCase();
  const list = $('#files');
  list.replaceChildren();
  for (const control of sortButtons) {
    const selected = control.dataset.sort === sortKey;
    control.dataset.order = selected ? (order === 1 ? 'asc' : 'desc') : '';
    control.setAttribute('aria-label', 'Sort by ' + control.textContent + (selected ? (order === 1 ? ', ascending' : ', descending') : ''));
  }
  const sorted = [...(files || [])];
  if (sortKey !== 'name') sorted.sort((a, b) => a[sortKey] - b[sortKey]);
  if (order === -1) sorted.reverse();
  for (const file of sorted) {
    if (filter && file.type !== filter || !file.name.toLowerCase().includes(term)) continue;
    const row = element('div', 'row');
    const symbol = element('span', 'file-icon ' + file.type);
    symbol.append(icon(file.type));
    const remove = button('Delete ' + file.name, () => {
      confirmAction('Delete this source?', file.name + ' will be deleted from the local source folder. This cannot be undone.',
        'Delete', async () => {
          remove.disabled = true;
          try {
            await request('documents/' + encodeURIComponent(file.name), {method: 'DELETE'});
            await loadFiles();
            notify('Source deleted');
            $('#search').focus();
          } catch (err) { notify(err.message); remove.disabled = false; }
        }, true);
    }, 'trash', 'icon');
    remove.disabled = $('#drop').disabled;
    row.append(symbol, button(file.name, () => inspect(file), null, 'filename'),
      element('span', 'date', new Date(file.modified * 1000).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'})),
      element('span', 'size', fileSize(file.size)), remove);
    list.append(row);
  }
  $('#result-total').textContent = files?.length && (filter || term) ? list.children.length + ' of ' + files.length + ' shown' : '';
  if (!list.children.length) list.append(element('p', 'empty', filesError || (files?.length ? 'No matching files' : 'No files yet')));
}
$('#filter').onchange = $('#search').oninput = renderList;

let latestLoad = 0;
async function loadFiles() {
  const load = ++latestLoad;
  try {
    const data = await request('documents');
    if (load !== latestLoad) return;
    files = data.sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true}));
    filesError = '';
  } catch {
    if (load !== latestLoad) return;
    files = null;
    filesError = 'Could not load sources';
  }
  $('#file-count').textContent = files?.length ?? '';
  $('#storage').textContent = files ? files.length + (files.length === 1 ? ' file · ' : ' files · ') +
    fileSize(files.reduce((total, file) => total + file.size, 0)) : '';
  const sources = $('#sources');
  sources.replaceChildren();
  for (const file of files || []) {
    const entry = button(file.name, () => inspect(file));
    const symbol = element('span', 'file-icon ' + file.type);
    symbol.append(icon(file.type));
    entry.replaceChildren(symbol, element('span', 'filename', file.name), element('span', 'size', fileSize(file.size)));
    sources.append(entry);
  }
  if (!files?.length) sources.append(element('p', 'empty', filesError || 'No sources yet'));
  renderList();
  refreshState();
}
$('#refresh').onclick = loadFiles;

const drop = $('#drop');
const upload = $('#upload');
drop.onclick = $('#add-source').onclick = () => upload.click();
upload.onchange = () => {
  uploadFiles([...upload.files]);
  upload.value = '';
};
drop.ondragover = event => { event.preventDefault(); drop.classList.add('drag'); };
drop.ondragleave = () => drop.classList.remove('drag');
drop.ondrop = event => {
  event.preventDefault();
  drop.classList.remove('drag');
  if (!drop.disabled) uploadFiles([...event.dataTransfer.files]);
};

function sendFile(file, progress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/documents/upload');
    xhr.upload.onprogress = event => { if (event.lengthComputable) progress(event.loaded / event.total); };
    xhr.onload = () => xhr.status === 200 ? resolve() : reject(new Error('Upload failed'));
    xhr.onerror = () => reject(new Error('Connection lost'));
    const data = new FormData();
    data.set('file', file);
    xhr.send(data);
  });
}

async function uploadFiles(batch) {
  if (!batch.length || uploading) return;
  if (!files) return notify('Refresh the library before uploading files.');
  const names = new Set(files.map(file => file.name.toLowerCase()));
  const extensions = upload.accept.split(',');
  for (const file of batch) {
    const name = file.name.toLowerCase();
    if (!extensions.some(ext => name.endsWith(ext))) return notify('Unsupported file type for ' + file.name);
    if (names.has(name)) return notify('Duplicate filename. Rename ' + file.name + ' before uploading.');
    names.add(name);
  }
  uploading = true;
  refreshState();
  $('#search').value = $('#filter').value = '';
  navigate('library');
  $('#upload-state').hidden = false;
  const failed = [];
  for (const [index, file] of batch.entries()) {
    $('#upload-state span').textContent = 'Uploading ' + file.name + ' (' + (index + 1) + '/' + batch.length + ')';
    const progress = value => { $('progress').value = (index + value) / batch.length; };
    progress(0);
    try { await sendFile(file, progress); }
    catch { failed.push(file.name); }
  }
  uploading = false;
  $('#upload-state').hidden = true;
  await loadFiles();
  notify(failed.length ? 'Upload failed for ' + failed.join(', ') : 'Upload complete. Indexing will start automatically.');
}

// Composer and conversation
const conversation = $('#conversation');
const messages = $('#messages');
const historyTurns = [];
const scrollDown = () => { conversation.scrollTop = conversation.scrollHeight; };
function resizeDraft() {
  question.style.height = 'auto';
  question.style.height = question.scrollHeight + 'px';
  $('#mic').disabled = $('#send').disabled || !!imageFile || !!question.value.trim();
  $('#mic').title = imageFile || question.value.trim() ? 'Clear the draft to ask by voice' : 'Ask by voice';
}
question.oninput = resizeDraft;
question.onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    if (!$('#send').disabled) $('#composer').requestSubmit();
  }
};
document.querySelectorAll('[data-prompt]').forEach(node => {
  node.onclick = () => {
    question.setRangeText(node.dataset.prompt, question.selectionStart, question.selectionEnd, 'end');
    resizeDraft();
    question.focus();
  };
});

function attach(file) {
  const preview = $('#attachment img');
  if (imageFile) URL.revokeObjectURL(preview.src);
  imageFile = file;
  $('#attachment').hidden = !file;
  if (file) {
    preview.src = URL.createObjectURL(file);
    $('#attachment span').textContent = file.name;
  } else preview.removeAttribute('src');
  refreshState();
}
$('#detach').onclick = () => { attach(null); question.focus(); };
$('#attach').onclick = () => $('#image-input').click();
$('#image-input').onchange = event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) return notify('Choose an image file.');
  attach(file);
  question.focus();
};

$('#new-chat').onclick = () => {
  function reset() {
    closePassages();
    stopSpeech();
    for (const img of messages.querySelectorAll('.user img')) URL.revokeObjectURL(img.src);
    messages.replaceChildren();
    historyTurns.length = 0;
    conversation.hidden = true;
    $('#chat').classList.remove('active');
    question.value = '';
    attach(null);
    navigate('chat');
    resizeDraft();
    question.focus();
  }
  if (messages.children.length || question.value || imageFile) {
    confirmAction('Start a new chat?', 'This clears the current conversation and draft. Your source library stays available.', 'New chat', reset);
  } else reset();
};

// Treat all model output, filenames and excerpts as text. Format only simple Markdown.
function formatAnswer(text) {
  const body = element('div');
  let list;
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*(#{1,6}|[-*]|\d+\.)\s+(.*)/);
    const marker = match?.[1];
    const item = marker && !marker.startsWith('#');
    if (!item) list = null;
    if (!line.trim()) continue;
    if (item) {
      const type = /\d/.test(marker) ? 'ol' : 'ul';
      if (list?.localName !== type) {
        list = element(type);
        body.append(list);
      }
    }
    const block = element(item ? 'li' : marker ? 'h3' : 'p');
    const content = match ? match[2] : line;
    for (const part of content.split(/(\*\*.+?\*\*|`.+?`)/g)) {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) block.append(element('strong', '', part.slice(2, -2)));
      else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) block.append(element('code', '', part.slice(1, -1)));
      else block.append(part);
    }
    (list || body).append(block);
  }
  return body;
}

// Keep the answer and its retrieved text readable together on wide screens.
const dock = matchMedia('(min-width: 1160px)');
let passageButton = null;
function closePassages(restoreFocus = false) {
  if (!passageButton) return;
  const previous = passageButton;
  passageButton = null;
  previous.setAttribute('aria-expanded', 'false');
  dialog.removeAttribute('data-passages');
  dialog.close();
  if (restoreFocus) previous.focus();
}
dialog.oncancel = event => {
  if (!passageButton) return;
  event.preventDefault();
  closePassages(true);
};
$('#dismiss').onclick = () => passageButton ? closePassages(true) : dialog.close();
dock.onchange = () => closePassages(true);

function showPassages(sources, control) {
  if (passageButton === control) return closePassages(true);
  closePassages();
  passageButton = control;
  control.setAttribute('aria-expanded', 'true');
  const body = element('div', 'passages');
  const filter = element('select');
  filter.setAttribute('aria-label', 'Filter passages by file');
  const filenames = sources.map(src => src.filename || 'Unknown source');
  filter.add(new Option('All files (' + sources.length + (sources.length === 1 ? ' passage)' : ' passages)'), ''));
  for (const name of new Set(filenames)) {
    filter.add(new Option(name + ' (' + filenames.filter(file => file === name).length + ')', name));
  }
  const list = element('div', 'passage-list');
  function update() {
    list.replaceChildren();
    sources.forEach((src, index) => {
      if (filter.value && filenames[index] !== filter.value) return;
      const details = element('details');
      const title = element('summary', '', (index + 1) + '. ' + filenames[index]);
      title.title = src.source || '';
      details.append(title);
      if (Number.isFinite(src.score)) details.append(element('small', '', 'Distance ' + src.score.toFixed(4)));
      // Some PDFs encode list bullets using the private Wingdings range.
      const excerpt = (src.content || '').replace(/^(\s*)[\uf0d8\uf0b7]/gm, '$1•');
      details.append(element('p', '', excerpt));
      details.open = !list.children.length;
      list.append(details);
    });
    list.scrollTop = 0;
  }
  filter.onchange = update;
  update();
  body.append(filter, element('small', '', 'Lower search distances indicate closer matches.'), list);
  setDialogContent('Retrieved passages', body, []);
  dialog.setAttribute('data-passages', '');
  if (dock.matches) dialog.show();
  else dialog.showModal();
  $('#dismiss').focus();
  if (dock.matches) control.closest('article').scrollIntoView({block: 'start'});
}

let speech;
function stopSpeech() {
  if (!speech) return;
  const {control} = speech;
  speech = null;
  speechSynthesis.cancel();
  control.replaceChildren(icon('speaker'), 'Read aloud');
}
function readAloud(answer, control) {
  const same = speech?.control === control;
  stopSpeech();
  if (same) return;
  if (!window.speechSynthesis) return notify('Speech playback is unavailable in this browser.');
  const utterance = new SpeechSynthesisUtterance(answer.replace(/[#*`]/g, ''));
  speech = {control, utterance};
  control.replaceChildren(icon('speaker'), 'Stop audio');
  utterance.onend = utterance.onerror = () => {
    if (speech?.utterance === utterance) stopSpeech();
  };
  speechSynthesis.speak(utterance);
}

function renderAnswer({answer, sources, image_description}) {
  const message = element('article', 'assistant message');
  const byline = element('div', 'byline', 'Research assistant');
  const logo = element('img');
  logo.src = 'layers.svg';
  logo.alt = '';
  byline.prepend(logo);
  message.append(byline, formatAnswer(answer));
  if (image_description) {
    const description = element('details');
    description.append(element('summary', '', 'Image description'), element('p', '', image_description));
    message.append(description);
  }
  const actions = element('div', 'message-actions');
  if (sources?.length) {
    const passages = button(sources.length + (sources.length === 1 ? ' passage' : ' passages'),
      event => showPassages(sources, event.currentTarget), 'library', 'outline');
    passages.setAttribute('aria-expanded', 'false');
    byline.append(passages);
  }
  actions.append(button('Read aloud', event => readAloud(answer, event.currentTarget), 'speaker'),
    button('Copy', async () => {
      try { await navigator.clipboard.writeText(answer); notify('Answer copied'); }
      catch { notify('Clipboard access is unavailable. Select the text to copy it.'); }
    }, 'copy'));
  message.append(actions);
  return message;
}

async function ask(text, file, audio) {
  if (busy) return;
  closePassages();
  busy = true;
  stopSpeech();
  const data = new FormData();
  data.set('history', JSON.stringify(historyTurns.slice(-10)));
  if (audio) data.set('audio', audio, 'query.wav');
  else {
    data.set('query', text || 'Describe this image.');
    if (file) data.set('image', file);
  }
  const user = element('div', 'user message', audio ? 'Voice question' : text);
  if (file) {
    const img = element('img');
    img.alt = file.name;
    img.src = URL.createObjectURL(file);
    img.onload = scrollDown;
    user.prepend(img);
  }
  question.value = '';
  question.disabled = true;
  attach(null);
  conversation.hidden = false;
  $('#chat').classList.add('active');
  resizeDraft();
  const pending = element('div', 'pending', audio ? 'Processing your voice question…' :
    file ? 'Analyzing the image and searching sources…' : 'Searching sources and preparing an answer…');
  const elapsed = element('time', '', '0:00');
  elapsed.setAttribute('aria-hidden', 'true');
  pending.append(elapsed);
  const started = Date.now();
  const timer = setInterval(() => {
    const seconds = Math.floor((Date.now() - started) / 1000);
    elapsed.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }, 1000);
  messages.append(user, pending);
  scrollDown();
  try {
    const result = await request(audio ? 'voice-query' : 'query', {method: 'POST', body: data});
    if (result.error || !result.answer) throw new Error(result.error || 'No answer returned.');
    if (audio) user.textContent = result.transcription;
    pending.replaceWith(renderAnswer(result));
    historyTurns.push({role: 'user', content: result.transcription || data.get('query')}, {role: 'assistant', content: result.answer});
    user.scrollIntoView({block: 'start'});
  } catch (err) {
    pending.replaceWith(element('p', 'message error', err.message));
    if (!audio) {
      user.querySelectorAll('img').forEach(img => URL.revokeObjectURL(img.src));
      user.remove();
      question.value = text;
      attach(file);
    }
    scrollDown();
  } finally {
    clearInterval(timer);
    busy = false;
    question.disabled = false;
    refreshState();
    resizeDraft();
    if (view === 'chat' && !dialog.open && !mobile.matches) question.focus({preventScroll: true});
  }
}
$('#composer').onsubmit = event => {
  event.preventDefault();
  if ($('#send').disabled) return;
  const text = question.value.trim();
  if (text || imageFile) ask(text, imageFile);
  else question.focus();
};


// Decode at the browser's audio rate before converting to Whisper's 16 kHz mono WAV.
$('#mic').onclick = async () => {
  requestingMic = true;
  question.disabled = true;
  refreshState();
  stopSpeech();
  let stream;
  try {
    if (!window.MediaRecorder || !window.AudioContext) throw new Error('Recording unavailable');
    stream = await navigator.mediaDevices.getUserMedia({audio: true});
    if (view !== 'chat') {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    const recorder = new MediaRecorder(stream);
    const session = {recorder, chunks: [], send: false};
    recorder.ondataavailable = event => session.chunks.push(event.data);
    recorder.onerror = () => { stopVoice(false); notify('Recording failed. Please try again.'); };
    recorder.onstop = async () => {
      stream.getTracks().forEach(track => track.stop());
      clearInterval(session.timer);
      $('#recording').hidden = true;
      let context;
      try {
        if (session.send) {
          context = new AudioContext();
          const blob = new Blob(session.chunks, {type: recorder.mimeType});
          const decoded = await context.decodeAudioData(await blob.arrayBuffer());
          const samples = downsampleBuffer(decoded.getChannelData(0), decoded.sampleRate, 16000);
          ask('', null, encodeWAV(samples, 16000));
        }
      } catch { notify('Could not read the recording. Try again.'); }
      finally {
        context?.close();
        recording = null;
        question.disabled = busy;
        refreshState();
      }
    };
    recorder.start();
    recording = session;
    $('#recording').hidden = false;
    $('#recording time').textContent = '00:00';
    $('#cancel-recording').focus();
    let elapsed = 0;
    session.timer = setInterval(() => {
      elapsed++;
      $('#recording time').textContent = '00:' + String(elapsed).padStart(2, '0');
      if (elapsed >= 60) stopVoice(true);
    }, 1000);
  } catch {
    stream?.getTracks().forEach(track => track.stop());
    notify('Could not record. Check your microphone permissions and browser support.');
  } finally {
    requestingMic = false;
    question.disabled = !!recording;
    refreshState();
  }
};

function stopVoice(send) {
  if (!recording || recording.recorder.state === 'inactive') return;
  recording.send = send;
  recording.recorder.stop();
}
$('#cancel-recording').onclick = () => stopVoice(false);
$('#send-recording').onclick = () => stopVoice(true);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopVoice(false); });

refreshState();
checkStatus();
loadFiles();
pollIngest();
