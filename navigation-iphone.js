/* El meu pis: navegacio per targetes d'habitacions, sense filtres duplicats. */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
    input, select, textarea { font-size: 16px !important; }
    button, a { touch-action: manipulation; }
    .chips { display: none !important; }
    .room-back { margin: 0 0 12px; }
    .room-back button { min-height: 44px; }
    .room-add { margin: 0 0 16px; }
    .room-add button { min-height: 44px; }
    .grid .card { min-height: 110px; }
    .bottom button { min-height: 48px; }
    @media(max-width: 420px) { .grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
  `;
  document.head.appendChild(style);

  const view = document.getElementById('view');
  if (!view) return;
  let currentRoom = null;
  const knownRooms = ['Cuina','Saló-menjador','Dormitori principal','Despatx i convidats','Bany','Safareig','Entrada','General'];
  let internalUpdate = false;

  function apply() {
    if (internalUpdate) return;
    internalUpdate = true;
    try {
      const grid = view.querySelector('.grid');
      if (!grid) { currentRoom = null; return; }
      const cards = [...grid.querySelectorAll('button[data-room]')];
      if (!cards.length) return;
      const list = view.querySelector('.chips');
      const title = list?.previousElementSibling;
      const heading = title?.querySelector('h2');
      const allButton = list?.querySelector('button[data-room="Totes"]');
      const activeRoom = list?.querySelector('button.on[data-room]')?.dataset.room;
      if (!currentRoom || !knownRooms.includes(currentRoom)) {
        grid.hidden = false;
        grid.style.display = '';
        if (title) title.style.display = 'none';
        if (list) list.style.display = 'none';
        // La portada mostra les habitacions; la llista d'articles nomes apareix en entrar-hi.
        [...view.children].forEach(el => {
          if (el === grid || el.contains(grid)) return;
          if (el.classList.contains('item') || el.classList.contains('empty')) el.style.display = 'none';
        });
        return;
      }
      grid.style.display = 'none';
      
      // Recuperar la visibilitat dels articles
      // quan entrem en una habitació.
view.querySelectorAll('.item, .empty').forEach(el => {
  el.style.display = '';
});
      if (title) title.style.display = '';
      if (heading) heading.textContent = currentRoom;
      if (list) list.style.display = 'none';
      const top = grid.previousElementSibling;
      let back = view.querySelector('.room-back');
      if (!back) {
        back = document.createElement('div');
        back.className = 'room-back';
        back.innerHTML = '<button type="button">← Tornar a les habitacions</button>';
        grid.before(back);
      }
      back.querySelector('button').onclick = () => {
        currentRoom = null;
        allButton?.click();
        apply();
      };
      let add = view.querySelector('.room-add');
      if (!add) {
        add = document.createElement('div');
        add.className = 'room-add';
        add.innerHTML = '<button type="button" class="primary">+ Afegir article</button>';
        if (title) title.after(add); else grid.after(add);
      }
      add.querySelector('button').onclick = () => document.getElementById('add')?.click();
      if (activeRoom !== currentRoom) {
        const filter = list?.querySelectorAll('button[data-room]');
        [...(filter||[])].find(b=>b.dataset.room===currentRoom)?.click();
      }
    } finally { internalUpdate = false; }
  }
  // Les targetes existents mantenen la seva logica de filtratge; nomes canviem la presentacio.
  view.addEventListener('click', e => {
    const card = e.target.closest('.grid button[data-room]');
    if (card) { currentRoom = card.dataset.room; setTimeout(apply,0); }
  });
  const observer = new MutationObserver(() => { if (!internalUpdate) queueMicrotask(apply); });
  observer.observe(view,{childList:true,subtree:false});
  apply();
})();
