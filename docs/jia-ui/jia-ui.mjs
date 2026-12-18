// JIA UI/UX Design System 1.0.0. Opt-in; no network, payment, analytics or storage by default.
export const version = '1.0.0';
export function stepQuantity(value, delta, {min=1,max=99,step=1}={}) {
  if (![value,delta,min,max,step].every(Number.isSafeInteger) || max<min || step<1) throw new TypeError('Invalid quantity');
  return Math.min(max, Math.max(min, value + delta*step));
}
export function totalMinor(lines) {
  let sum=0;
  for(const {quantity,unitMinor} of lines) {
    if(!Number.isSafeInteger(quantity)||quantity<0||!Number.isSafeInteger(unitMinor)||unitMinor<0) throw new TypeError('Invalid line');
    sum+=quantity*unitMinor;
    if(!Number.isSafeInteger(sum)) throw new RangeError('Total overflow');
  }
  return sum;
}
export function validateField(input, errorEl) {
  const message=input.validity.valid?'':input.validationMessage;
  errorEl.textContent=message;
  if(message) input.setAttribute('aria-invalid','true'); else input.removeAttribute('aria-invalid');
  if(errorEl.id){const ids=new Set((input.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));ids.add(errorEl.id);input.setAttribute('aria-describedby',[...ids].join(' '));}
  return !message;
}
export function passwordEstimate(value) {
  // Guidance only, not a security guarantee or a replacement for server-side policy.
  const chars=[...String(value)];
  const groups=[/[a-z]/,/[A-Z]/,/\d/,/[^a-zA-Z0-9]/].filter(r=>r.test(value)).length;
  if(chars.length<8 || new Set(chars).size<4) return 0;
  if(chars.length>=16&&new Set(chars).size>=10) return 3;
  return chars.length>=12&&groups>=2?2:1;
}
export function toggle(button, checked) {button.setAttribute('aria-checked',String(Boolean(checked)));return Boolean(checked);}
const busy=new WeakSet();
export async function runBusy(button, work, {pending,success,onError}={}) {
  if(busy.has(button)||button.disabled) return {skipped:true};
  busy.add(button);button.disabled=true;button.setAttribute('aria-busy','true');button.dataset.jiaBusy='true';const former=button.textContent;
  try {if(pending) button.textContent=pending;const value=await work();if(success) button.textContent=success;return {ok:true,value};}
  catch(error){button.textContent=former;onError?.(error);return {ok:false,error};}
  finally {button.disabled=false;button.removeAttribute('aria-busy');delete button.dataset.jiaBusy;busy.delete(button);if(!success||button.textContent===pending)button.textContent=former;}
}
export async function optimistic({apply,save,rollback}) {
  // Reversible local actions only. Never payments, stock, bookings, invoices or clinical records.
  const undo=apply();try{return await save();}catch(error){rollback(undo);throw error;}
}
export async function copyText(text, {clipboard=globalThis.navigator?.clipboard, onCopied}={}) {
  if(!clipboard?.writeText) throw new Error('Clipboard unavailable');
  await clipboard.writeText(String(text));onCopied?.();return true;
}
export function undoable({apply,undo,commit,ms=5000}) {
  const record=apply();let state='pending';let promise;const finalize=()=>{if(state!=='pending')return promise;state='committing';promise=Promise.resolve().then(()=>commit(record)).then(v=>{state='committed';return v;},e=>{state='failed';undo(record);throw e;});return promise;};
  const timer=setTimeout(()=>{finalize()?.catch(()=>{});},ms);
  return {get state(){return state;},undo(){if(state!=='pending')return false;clearTimeout(timer);undo(record);state='undone';return true;},commit(){clearTimeout(timer);return finalize();}};
}
export function bindHold(button, onConfirm, {ms=900,onProgress=()=>{}}={}) {
  let started=0,raf=0,held=false;
  const reset=()=>{held=false;cancelAnimationFrame(raf);onProgress(0);};
  const tick=now=>{if(!held)return;const p=Math.min(1,(now-started)/ms);onProgress(p);if(p<1)raf=requestAnimationFrame(tick);else{reset();onConfirm();}};
  const start=()=>{if(held||button.disabled)return;held=true;started=performance.now();raf=requestAnimationFrame(tick);};
  const pointer=e=>{if(e.button===0)start();}; const key=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();start();}};
  const events=[['pointerdown',pointer],['pointerup',reset],['pointercancel',reset],['pointerleave',reset],['keydown',key],['keyup',reset],['blur',reset]];
  events.forEach(([n,f])=>button.addEventListener(n,f));return ()=>{reset();events.forEach(([n,f])=>button.removeEventListener(n,f));};
}
export function bump(element){element.removeAttribute('data-jia-bump');requestAnimationFrame(()=>{element.setAttribute('data-jia-bump','');});}
export function search(items, query, fields){const q=String(query).trim().toLocaleLowerCase();return items.filter(item=>fields.some(f=>String(item[f]??'').toLocaleLowerCase().includes(q)));}
export function saveDraft(storage,key,data,{allowedFields=[]}={}) {
  // Explicit allowlist only; never store payment, credentials, personal or clinical information.
  const result={};for(const field of allowedFields)if(Object.hasOwn(data,field))result[field]=data[field];storage.setItem(key,JSON.stringify(result));
}
export function loadDraft(storage,key){try{return JSON.parse(storage.getItem(key)||'null');}catch{return null;}}
export function checkoutStep(current,direction,max,{validate=()=>true}={}) {if(direction>0&&!validate(current))return current;return stepQuantity(current,direction,{min:1,max});}
export function bindSwipe(element,onAction,{threshold=75}={}) {
  let point;const down=e=>{if(e.pointerType==='touch')point=[e.clientX,e.clientY];};const up=e=>{if(!point)return;const [x,y]=point;point=null;const dx=e.clientX-x,dy=e.clientY-y;if(Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.5)onAction(dx<0?'left':'right');};const cancel=()=>{point=null;};
  element.addEventListener('pointerdown',down);element.addEventListener('pointerup',up);element.addEventListener('pointercancel',cancel);return ()=>{element.removeEventListener('pointerdown',down);element.removeEventListener('pointerup',up);element.removeEventListener('pointercancel',cancel);};
}
export function bindPullRefresh(element,onRefresh,{threshold=90}={}) {
  let start=null,busy=false;const down=e=>{if(e.pointerType==='touch'&&element.scrollTop===0)start=e.clientY;};const up=async e=>{const y=start;start=null;if(y===null||e.clientY-y<threshold||element.scrollTop!==0||busy)return;busy=true;try{await onRefresh();}finally{busy=false;}};const cancel=()=>{start=null;};
  element.addEventListener('pointerdown',down);element.addEventListener('pointerup',up);element.addEventListener('pointercancel',cancel);return ()=>{element.removeEventListener('pointerdown',down);element.removeEventListener('pointerup',up);element.removeEventListener('pointercancel',cancel);};
}
