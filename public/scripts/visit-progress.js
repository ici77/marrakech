(() => {
  const key = 'marruecos-2026:visitas:v1';
  const empty = () => ({ version: 1, visits: {} });
  const read = () => { try { const value = JSON.parse(localStorage.getItem(key) || 'null'); return value?.version === 1 && value.visits && typeof value.visits === 'object' ? value : empty(); } catch { return empty(); } };
  const write = (value) => { try { localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new CustomEvent('visit-progress-change', { detail: value })); } catch {} };
  const set = (id, state, date) => { const value = read(); if (state === 'pending') delete value.visits[id]; else value.visits[id] = { state: 'completed', completedAt: date || new Date().toISOString().slice(0, 10) }; write(value); return value; };
  const render = () => {
    const progress = read();
    document.querySelectorAll('[data-visit-control]').forEach(control => {
      const entry = progress.visits[control.dataset.visitControl], done = entry?.state === 'completed', row = control.closest('[data-visit-row]');
      if (row) row.dataset.visitState = done ? 'done' : 'pending';
      control.setAttribute('aria-pressed', String(done)); control.classList.toggle('is-done', done);
      const label = control.querySelector('[data-visit-label]'); if (label) label.textContent = done ? 'Realizado' : 'Marcar realizado';
      const date = row?.querySelector('[data-visit-date]'); if (date) { date.hidden = !done; if (done) date.value = entry.completedAt || ''; }
    });
    document.querySelectorAll('[data-visit-progress]').forEach(root => { const ids = (root.dataset.visitIds || '').split(',').filter(Boolean), done = ids.filter(id => progress.visits[id]?.state === 'completed').length, label = root.querySelector('[data-visit-progress-label]'), bar = root.querySelector('[data-visit-progress-bar]'); if (label) label.textContent = `Visitas imprescindibles: ${done} de ${ids.length} realizadas`; if (bar) bar.style.width = `${ids.length ? done * 100 / ids.length : 0}%`; });
    document.querySelectorAll('[data-visit-summary]').forEach(root => { const ids = (root.dataset.visitIds || '').split(',').filter(Boolean), done = ids.filter(id => progress.visits[id]?.state === 'completed').length; root.querySelector('[data-summary-done]')?.replaceChildren(String(done)); root.querySelector('[data-summary-pending]')?.replaceChildren(String(ids.length - done)); root.querySelector('[data-summary-total]')?.replaceChildren(String(ids.length)); });
  };
  document.addEventListener('click', event => { const control = event.target.closest('[data-visit-control]'); if (!control) return; const id = control.dataset.visitControl, done = read().visits[id]?.state === 'completed'; set(id, done ? 'pending' : 'completed'); render(); });
  document.addEventListener('change', event => { const input = event.target.closest('[data-visit-date]'); if (!input) return; const id = input.closest('[data-visit-row]')?.dataset.visitRow; if (id && input.value) set(id, 'completed', input.value); render(); });
  window.addEventListener('storage', event => { if (event.key === key) render(); }); window.addEventListener('visit-progress-change', render);
  window.VisitProgress = { read, set, reset: () => write(empty()), export: () => JSON.stringify(read(), null, 2), importProgress: raw => { const value = JSON.parse(raw); if (!value?.visits || typeof value.visits !== 'object') throw new Error('Formato de progreso no válido'); write({ version: 1, visits: value.visits }); } };
  render();
})();
