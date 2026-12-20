'use strict';
// Opt-in, disposable browser tab. Uses read-only profile requests, no answer submission.
if(location.search==='?check=1'){
 (async()=>{
  const pause=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  const original=state.look,rows=[];
  document.body.inert=true;
  try{
   await document.fonts.ready;
   const scenes={home:'.identity',learn:'.lesson, .award',watch:'.watchShelf',research:'#mapPanel .verse',quiz:'.matchHero',saved:'.deck'};
   for(const page of Object.keys(scenes)){
    history.replaceState(null,'','#'+page);render(true);
    for(let n=0;n<65&&!$(scenes[page]);n++)await pause(75);
    for(const style in styles){
     state.look=appearance({all:style});applyTheme();
     await frame();await frame();
     const errors=[];
     if(!$(scenes[page]))errors.push('page did not load');
     if(document.documentElement.scrollWidth>innerWidth+2)errors.push('horizontal overflow');
     if(!getComputedStyle(document.documentElement).getPropertyValue('--cta').trim())errors.push('missing colours');
     if(!$('nav a[aria-current][href="#'+page+'"]'))errors.push('navigation');
     if(page==='research'&&$$('.orb').length!==5)errors.push('map');
     if(page==='learn'&&$('.engraving img')){
      try{await $('.engraving img').decode()}catch{errors.push('illustration')}
     }
     rows.push({page,style,errors});
    }
   }
   history.replaceState(null,'','#quiz/path');render(true);
   for(let n=0;n<65&&!$('#tw-canvas');n++)await pause(75);
   const canvas=$('#tw-canvas'),ctx=canvas?.getContext('2d');
   for(let n=0;n<65&&ctx&&!ctx.getImageData(1,1,1,1).data[3];n++)await pause(75);
   if(!ctx||!ctx.getImageData(1,1,1,1).data[3])rows.push({page:'quiz',style:'tower',errors:['canvas did not draw']});
  }catch(e){rows.push({page:'home',style:'tower',errors:[String(e)]})}
  finally{
   document.body.inert=false;
   history.replaceState(null,'',location.pathname+'#home');
   state.look=original;render(true);
   const failures=rows.filter(r=>r.errors.length);
   modal('Device check',`<p>${rows.filter(r=>!r.errors.length).length} / 24 tab and theme checks passed at ${innerWidth} × ${innerHeight}.</p>
    <p class="small">Checks include loading, navigation, colour tokens and page width. The tower also checks for a painted canvas. No test scores were submitted.</p>
    ${failures.map(r=>`<p>${navNames[r.page]} · ${styles[r.style][0]} · ${esc(r.errors.join(', '))}</p>`).join('')||'<p>Tower canvas loaded.</p>'}
    <button class="btn wide" data-action="close">Done</button>`)
  }
 })()
}
