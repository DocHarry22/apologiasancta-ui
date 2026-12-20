'use strict';
// Android 11 emulator images can ship WebView 83.
if(!Object.hasOwn)Object.defineProperty(Object,'hasOwn',{configurable:true,writable:true,value:(o,k)=>Object.prototype.hasOwnProperty.call(o,k)});
const navNames={home:'Home',learn:'Learn',watch:'Watch',research:'Research',quiz:'Quiz',saved:'Saved'};
const originals={home:'tower',learn:'manuscript',watch:'galaxy',research:'galaxy',quiz:'arena',saved:'tower'};
const styles={tower:['Sacred Tower','#062622','#f8ca66'],manuscript:['Manuscript','#fcf6eb','#880e20'],galaxy:['Galaxy','#080f27','#69efff'],arena:['Arena','#f8faff','#0b46ef']};
const validSkin=v=>typeof v==='string'&&Object.hasOwn(styles,v)?v:'';
function appearance(d={}){
 const overrides={};
 for(const name in navNames){const t=validSkin(d?.overrides?.[name]);if(t)overrides[name]=t}
 return {all:validSkin(d?.all),overrides};
}
function owner(path=route()){
 const [page,id,via]=path;
 if(page==='case')return Object.hasOwn(navNames,via)?via:'learn';
 if(page==='library')return 'learn';
 if(['drill','practice','debate'].includes(page))return 'quiz';
 return Object.hasOwn(navNames,page)?page:'home';
}
function skin(tab=owner()){return state.look.overrides[tab]||state.look.all||originals[tab]}
function applyTheme(){
 const name=skin(),root=document.documentElement;
 root.dataset.theme=name;root.dataset.page=route()[0];root.dataset.tab=owner();root.dataset.size=state.size;
 $('meta[name=theme-color]').content=styles[name][1];
}
function displayName(){return state.name||'Learner'}
function stamp(){return `<span class="stamp">${esc(Array.from(displayName())[0].toUpperCase())}</span>`}
function toolbar(){
 const [page]=route();
 $('.brand').innerHTML='<img src="icon.svg" width="36" height="36" alt="">Apologia Sancta';
 $('.leadTool').innerHTML=page==='learn'?`<a class="icon" href="#home" aria-label="Home">${icon('back')}</a>`:'';
 $('.tools').innerHTML=`${page==='home'?`<a class="icon" href="#library" aria-label="Search library">${icon('search')}</a>`:''}
 <button class="icon" data-action="theme" aria-label="Choose themes">${icon('palette')}</button>
 <button class="icon" data-action="${page==='home'?'alerts':'settings'}" aria-label="${page==='home'?'Progress and profile':'Profile, reading size and settings'}">${page==='learn'?'Aa':page==='home'?icon('bell'):stamp()}</button>`;
}
function themeMenu(){
 const here=owner();
 const options=(id)=>Object.entries(styles).map(([k,[name]])=>`<option value="${k}" ${state.look.overrides[id]===k?'selected':''}>${name}</option>`).join('');
 modal('Appearance',`<p class="small">${navNames[here]} is using ${styles[skin()][0]}. Choose a theme below to apply it to every tab and clear individual choices.</p>
 <div class="swatches">${Object.entries(styles).map(([k,[name,bg,fg]])=>`<button data-action="global" data-look="${k}" style="background:${bg};color:${fg}" aria-pressed="${state.look.all===k}">${icon({tower:'cross',manuscript:'book',galaxy:'star',arena:'quiz'}[k])} ${name} ${state.look.all===k?'✓':''}</button>`).join('')}</div>
 <h3>Choose by tab</h3>${Object.entries(navNames).map(([id,title])=>`<label class="line skinRow">${title}
 <select data-skin="${id}"><option value="">Default · ${styles[state.look.all||originals[id]][0]}</option>${options(id)}</select></label>`).join('')}
 <div class="buttons"><button class="btn outline" data-action="resetMix">Original mix</button><button class="btn" data-action="close">Done</button></div>
 <button class="link" data-action="inbox">${icon("bell",17)} App updates</button>
 <button class="link" data-action="settings">Profile and backup ${icon('next',16)}</button>`);
}
function changeTheme(tab,choice){
 const name=validSkin(choice);
 if(tab==='all')state.look=appearance({all:name});
 else if(Object.hasOwn(navNames,tab)){
 if(name)state.look.overrides[tab]=name;else delete state.look.overrides[tab];
 }
 persist();applyTheme();const y=sheet.scrollTop;themeMenu();sheet.scrollTop=y;
 if(tab!=='all')sheet.querySelector?.('[data-skin="'+tab+'"]')?.focus({preventScroll:true});
}
document.addEventListener('change',e=>{
 const id=e.target.dataset?.skin;
 if(id)changeTheme(id,e.target.value);
 if(e.target.id==='readSize'){
 state.size=['normal','large','larger'].includes(e.target.value)?e.target.value:'normal';persist();applyTheme();
 }
});

