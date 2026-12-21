/* El meu pis V4: complements no destructius per a la V3. */
(() => {
'use strict';
const KEY='el-meu-pis-v3',FAV='el-meu-pis-favorits-v4',BACKUP='el-meu-pis-backup-v4';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','&quot;':'&quot;','"':'&quot;'}[c]));
const rooms=['Cuina','Saló-menjador','Dormitori principal','Despatx i convidats','Bany','Safareig','Entrada','General'];
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem(FAV)||'[]'))}catch(e){}
let search='',shopMode='super',onlyFav=false,groupOpen={};
const style=document.createElement('style');style.textContent=`
.v4tools{display:grid;gap:9px;margin:12px 0}.v4search{width:100%;font-size:16px!important;padding:12px;border:1px solid #d6c8ba;border-radius:11px;background:white}.v4bar{display:flex;gap:8px;flex-wrap:wrap}.v4bar button{min-height:43px}.v4bar .selected{background:#b47d59;color:white}.v4cat{border:1px solid #e5dbcf;background:#fff;border-radius:13px;margin:10px 0;overflow:hidden}.v4cat summary{padding:14px;font-weight:700;cursor:pointer;list-style-position:inside}.v4cat .item{margin:8px;border-radius:10px}.v4fav{font-size:19px;padding:6px 10px;margin-left:6px;color:#a8734e}.v4fav[aria-pressed=true]{background:#fff0d7}.v4hidden{display:none!important}.v4notice{background:#f0e5d9;border-radius:11px;padding:13px;margin:12px 0}.v4dialog{border:0;border-radius:15px;padding:20px;width:min(520px,95vw)}.v4dialog::backdrop{background:#30251d88}.v4dialog textarea{width:100%;font:16px system-ui;min-height:160px;border-radius:9px;padding:10px}.v4dialog select,.v4dialog input{width:100%;font-size:16px!important;padding:10px;margin:6px 0 12px}.v4dialog label{display:block;font-size:13px}.v4dialog footer{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}`;document.head.append(style);
function db(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
function saveDb(d){localStorage.setItem(KEY,JSON.stringify(d))}
function currentTab(){return document.querySelector('.bottom button.on')?.dataset.tab||'casa'}
function cardName(el){return el.querySelector('strong')?.textContent?.trim()||''}
function matchingItem(el,records){const name=cardName(el);const room=el.querySelector('.muted')?.textContent?.split(' · ')[0]?.trim();return records.find(x=>x.name===name&&x.room===room)||records.find(x=>x.name===name)}
function addToolbar(){const view=$('#view');if(!view)return;const tab=currentTab();if(!['casa','super','compres'].includes(tab))return;let bar=document.createElement('section');bar.className='v4tools';bar.id='v4toolbar';if(tab!=='compres')bar.innerHTML=`<input class="v4search" type="search" placeholder="Cerca articles..." aria-label="Cerca articles" value="${esc(search)}"><div class="v4bar"><button type="button" id="v4bulk">+ Diversos articles</button><button type="button" id="v4favs" class="${onlyFav?'selected':''}">★ Favorits</button></div>`;else bar.innerHTML=`<div class="v4bar"><button data-mode="super" class="${shopMode==='super'?'selected':''}">Supermercat</button><button data-mode="home" class="${shopMode==='home'?'selected':''}">Equipament</button><button data-mode="all" class="${shopMode==='all'?'selected':''}">Totes</button></div>`;view.prepend(bar);bar.querySelector('.v4search')?.addEventListener('input',e=>{search=e.target.value.toLocaleLowerCase('ca');filter()});bar.querySelector('#v4bulk')?.addEventListener('click',bulkDialog);bar.querySelector('#v4favs')?.addEventListener('click',()=>{onlyFav=!onlyFav;bar.querySelector('#v4favs').classList.toggle('selected',onlyFav);filter()});bar.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{shopMode=b.dataset.mode;bar.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('selected',x===b));filter()}));}
function decorate(){const view=$('#view'),d=db();if(!view||!d?.items)return;const tab=currentTab();const cards=[...view.querySelectorAll('.item')];for(const card of cards){if(card.classList.contains('check'))continue;const item=matchingItem(card,d.items);if(!item)continue;card.dataset.v4id=item.id;if(!card.querySelector('.v4fav')){const b=document.createElement('button');b.type='button';b.className='v4fav';b.textContent=favorites.has(item.id)?'★':'☆';b.setAttribute('aria-label','Marcar favorit');b.setAttribute('aria-pressed',String(favorites.has(item.id)));b.addEventListener('click',()=>{favorites.has(item.id)?favorites.delete(item.id):favorites.add(item.id);localStorage.setItem(FAV,JSON.stringify([...favorites]));b.textContent=favorites.has(item.id)?'★':'☆';b.setAttribute('aria-pressed',String(favorites.has(item.id)));filter()});card.querySelector('.head')?.append(b)}}if(tab==='mes'){const last=Number(localStorage.getItem(BACKUP)||0),days=Math.floor((Date.now()-last)/86400000);if(!last||days>=7){const note=document.createElement('div');note.className='v4notice';note.textContent=last?'Fa '+days+' dies de la darrera còpia. Exporta el JSON per protegir les dades.':'Encara no consta cap còpia de seguretat. Exporta el JSON.';view.prepend(note)}view.querySelector('#export')?.addEventListener('click',()=>localStorage.setItem(BACKUP,String(Date.now())),{once:true})}}
function filter(){const view=$('#view'),d=db();if(!view||!d?.items)return;const tab=currentTab();for(const card of view.querySelectorAll('.item')){let item;if(tab==='compres'){const name=card.querySelector('label')?.childNodes[0]?.textContent?.trim();item=d.items.find(x=>x.name===name)}else item=d.items.find(x=>String(x.id)===card.dataset.v4id);if(!item)continue;const text=[item.name,item.room,item.category,item.notes].join(' ').toLocaleLowerCase('ca');const visible=(tab!=='compres'||shopMode==='all'||item.kind===shopMode)&&(!search||text.includes(search))&&(!onlyFav||favorites.has(item.id));card.classList.toggle('v4hidden',!visible)}}
function categories(){if(currentTab()!=='casa')return;const view=$('#view'),d=db();if(!view||!d?.items)return;const cards=[...view.querySelectorAll('.item[data-v4id]')];if(!cards.length)return;const buckets=new Map();for(const card of cards){const item=d.items.find(x=>String(x.id)===card.dataset.v4id);if(!item)continue;const cat=item.category?.trim()||'Altres';if(!buckets.has(cat))buckets.set(cat,[]);buckets.get(cat).push(card)}const first=cards[0],parent=first.parentNode;for(const [cat,list] of buckets){const group=document.createElement('details');group.className='v4cat';group.open=groupOpen[cat]!==false;const sum=document.createElement('summary');sum.textContent=cat+' · '+list.length;group.append(sum);for(const card of list)group.append(card);parent.append(group);group.addEventListener('toggle',()=>{groupOpen[cat]=group.open})}}
function bulkDialog(){const dlg=document.createElement('dialog');dlg.className='v4dialog';dlg.innerHTML=`<h2>Afegir diversos articles</h2><p class="muted">Un article per línia. Pots posar una quantitat al final: «Plats; 6».</p><textarea placeholder="Paella\nCassola\nPlats; 6"></textarea><label>Habitació<select>${rooms.map(r=>`<option>${r}</option>`).join('')}</select></label><label>Categoria<input value="Estris" maxlength="60"></label><footer><button type="button" data-cancel>Cancel·lar</button><button type="button" class="primary" data-save>Afegir articles</button></footer>`;document.body.append(dlg);dlg.showModal();dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();dlg.addEventListener('close',()=>dlg.remove());dlg.querySelector('[data-save]').onclick=()=>{const d=db();if(!d||!Array.isArray(d.items))return alert('No es pot llegir l’inventari');const lines=dlg.querySelector('textarea').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(!lines.length)return alert('Escriu algun article');if(lines.length>100)return alert('Màxim 100 articles per operació');const room=dlg.querySelector('select').value,category=dlg.querySelector('input').value.trim()||'Altres',kind=currentTab()==='super'?'super':'home';for(const line of lines){const parts=line.split(';'),name=parts[0].trim(),n=parts[1]?Number(parts[1].trim()):1;if(!name||name.length>120||!Number.isInteger(n)||n<1||n>99999)return alert('Revisa: '+line)}for(const line of lines){const parts=line.split(';');d.items.push({id:'v4'+Date.now()+Math.random().toString(36).slice(2,9),name:parts[0].trim(),kind,room:kind==='super'?'Cuina':room,category,target:parts[1]?Number(parts[1].trim()):1,have:0,status:'Pendent',priority:'P2',price:0,notes:''})}saveDb(d);dlg.close();location.reload()}}
let busy=false;function enhance(){if(busy)return;busy=true;try{const view=$('#view');if(!view)return;view.querySelector('#v4toolbar')?.remove();view.querySelectorAll('.v4cat').forEach(group=>{group.querySelectorAll('.item').forEach(el=>group.before(el));group.remove()});addToolbar();decorate();categories();filter()}finally{busy=false}}
const view = $('#view');

if (view) {

  document.querySelectorAll('.bottom button')
    .forEach(button => {

      button.addEventListener('click', () => {
        search = '';
        onlyFav = false;

        setTimeout(enhance, 50);
      });

    });

  view.addEventListener('click', event => {

    const button = event.target.closest('button');

    if (!button) return;

    if (
      button.dataset.room ||
      button.dataset.plus ||
      button.dataset.minus ||
      button.dataset.edit ||
      button.id === 'archive'
    ) {
      setTimeout(enhance, 50);
    }

  });

  enhance();
}
})();
