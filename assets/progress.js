'use strict';
/* The browser v1 entry and the Android 0.5 data origin stay unchanged. */
const studyStorage=(()=>{
 function mirror(data,initial){
  try{return window.Sancta?.rememberStudy?.(data,initial)===true}catch{return false}
 }
 function nativeCopy(initial=false){
  try{return window.Sancta?.savedStudy?.(initial)||''}catch{return ''}
 }
 function parse(raw){
  if(!raw)return null;
  try{return validate(JSON.parse(raw))}catch{return null}
 }
 function read(){
  let raw='',blocked=false;
  try{raw=localStorage.getItem(key)||''}catch{blocked=true}
  const primary=parse(raw),last=nativeCopy();
  if(primary){
   // A fresh 0.7.0 install may have a current mirror but no initial checkpoint.
   const first=!nativeCopy(true);
   if(first||last!==raw)mirror(raw,first);
   return primary;
  }
  const other=parse(last)||parse(nativeCopy(true));
  if(other){
   try{if(!blocked)localStorage.setItem(key,JSON.stringify(other))}catch{}
   return other;
  }
  if(raw||last||blocked){memory=true;$('#failure').hidden=false}
  return defaults()
 }
 function write(){
  if(memory)return false;
  const data=JSON.stringify(state);
  try{localStorage.setItem(key,data);mirror(data,false);return true}
  catch{
   // A stale primary must never take precedence over a new secondary copy.
   memory=true;$('#failure').hidden=false;return false
  }
 }
 function merge(current,external){
  const out=validate(external);
  out.saved=[...new Set([...current.saved,...out.saved])];
  out.name=current.name||out.name;
  out.last=current.last||out.last;
  for(const {id} of cases){
   if(current.notes[id])out.notes[id]=current.notes[id];
   if(current.scores[id]!==undefined)out.scores[id]=Math.max(current.scores[id],out.scores[id]??0);
  }
  return out
 }
 function count(){
  try{const n=window.Sancta?.passedCount?.();return Number.isInteger(n)&&n>=0&&n<=8?n:null}catch{return null}
 }
 return {read,write,merge,count,original:()=>parse(nativeCopy(true))};
})();
