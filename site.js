'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
function replaceURL(url){try{history.replaceState(null,'',url)}catch(e){if(e.name!=='SecurityError')throw e}}
const course=$('.course-menu');document.addEventListener('click',e=>{if(course?.open&&!course.contains(e.target))course.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&course?.open){course.open=false;course.querySelector('summary').focus()}});
const menu=$('#menu');if(menu)menu.addEventListener('click',()=>{const n=$('#nav');const open=n.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=msg;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.remove(),3500)}
$$('[data-tabs]').forEach(root=>{const buttons=$$('[data-tab]',root),panels=$$('[role=tabpanel]',root);function select(i,update=false){if(!Number.isInteger(i)||i<0||i>=buttons.length)i=0;buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1});panels.forEach((p,j)=>p.hidden=i!==j);if(update){const url=new URL(location.href);url.searchParams.set('chapter',i);url.hash='chapter-'+i;replaceURL(url)}}buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i,true));b.addEventListener('keydown',e=>{let j=i;if(e.key==='ArrowRight')j=(i+1)%buttons.length;else if(e.key==='ArrowLeft')j=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=buttons.length-1;else return;e.preventDefault();select(j,true);buttons[j].focus()})});select(Number(new URLSearchParams(location.search).get('chapter')||0));const target=location.hash&&document.getElementById(location.hash.slice(1));if(target){const i=panels.findIndex(p=>p.contains(target));if(i>=0){select(i);requestAnimationFrame(()=>target.scrollIntoView())}}});
$$('video').forEach(v=>{v.addEventListener('error',()=>{v.closest('.film')?.querySelector('.video-error')?.removeAttribute('hidden')});v.querySelector('source')?.addEventListener('error',()=>{v.closest('.film')?.querySelector('.video-error')?.removeAttribute('hidden')})});
// Stop an educational film when the learner changes chapter or leaves the page.
// No autoplay on returning; the viewer can resume manually.
const educationalVideos=$$('video');
if(educationalVideos.length){
  const pauseFilms=()=>educationalVideos.forEach(video=>{if(!video.paused)video.pause()});
  document.addEventListener('click',event=>{if(event.target.closest('[data-emergency]'))pauseFilms()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseFilms()});
  window.addEventListener('pagehide',pauseFilms);
}

const cats=$$('[data-cat]');
if(cats.length){
  const articles=$$('#entries>.entry'),search=$('#search'),url=new URL(location.href);
  const initial=articles.find(article=>'#'+article.id===url.hash);
  let cat=initial&&!url.searchParams.get('q')?Number(initial.dataset.category):Number(url.searchParams.get('category')||0);
  if(!Number.isInteger(cat)||cat<0||cat>=cats.length)cat=0;
  search.value=url.searchParams.get('q')||'';
  function filter(){
    const query=search.value.trim().toLowerCase();
    let visible=0;
    cats.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===cat)));
    articles.forEach(article=>{
      const show=query?article.textContent.toLowerCase().includes(query):Number(article.dataset.category)===cat;
      article.hidden=!show;
      if(show) visible++; else article.querySelector('details').open=false;
    });
    $('.article-list-heading').textContent=query?'搜尋結果':'文章目錄';$('#result-count').textContent=query?'搜尋結果：'+visible+' 則':'共 '+visible+' 則知識';$('.empty-result').hidden=visible!==0;
    const current=new URL(location.href);
    current.searchParams.set('category',cat);
    if(query)current.searchParams.set('q',query);else current.searchParams.delete('q');
    if(!articles.some(article=>!article.hidden&&'#'+article.id===current.hash))current.hash='';
    replaceURL(current);
  }
  cats.forEach((button,i)=>button.addEventListener('click',()=>{cat=i;search.value='';articles.forEach(a=>a.querySelector('details').open=false);filter()}));
  search.addEventListener('input',()=>{articles.forEach(a=>a.querySelector('details').open=false);filter()});
  articles.forEach(article=>article.querySelector('details').addEventListener('toggle',()=>{const current=new URL(location.href);if(article.querySelector('details').open&&!article.hidden){articles.forEach(a=>{if(a!==article)a.querySelector('details').open=false});current.hash=article.id;replaceURL(current)}else if(current.hash==='#'+article.id){current.hash='';replaceURL(current)}}));
  filter();
  if(initial&&!initial.hidden){initial.querySelector('details').open=true;requestAnimationFrame(()=>initial.scrollIntoView());}
}
const emergencyButtons=$$('[data-emergency]');
if(emergencyButtons.length){
  const panels=$$('.emergency-panel');let active=-1;
  function openChapter(i,update=false){active=i;emergencyButtons.forEach((b,j)=>b.setAttribute('aria-expanded',String(i===j)));panels.forEach((p,j)=>p.hidden=i!==j);if(update){const u=new URL(location.href);if(i<0){u.searchParams.delete('chapter');u.hash=''}else{u.searchParams.set('chapter',i);u.hash='chapter-'+i}replaceURL(u)}}
  const u=new URL(location.href),id=u.hash.slice(1),target=document.getElementById(id);
  const hashIndex=panels.findIndex(p=>target&&p.contains(target));
  const param=u.searchParams.has('chapter')?Number(u.searchParams.get('chapter')):-1;
  const initial=hashIndex>=0?hashIndex:(Number.isInteger(param)&&param>=0&&param<panels.length?param:-1);
  openChapter(initial);
  if(initial>=0)requestAnimationFrame(()=>(hashIndex>=0?target:panels[initial]).scrollIntoView());
  emergencyButtons.forEach((b,i)=>b.addEventListener('click',()=>openChapter(active===i?-1:i,true)));
}
const preparePanels=$$('[data-prepare-panel]');
if(preparePanels.length){
  const links=$$('.prepare-tabs a');
  function selectPrepare(){const wanted=location.hash.slice(1);const target=document.getElementById(wanted);const selected=preparePanels.find(p=>p.id===wanted||(target&&p.contains(target)))||preparePanels[0];preparePanels.forEach(p=>p.hidden=p!==selected);links.forEach(a=>{if(a.hash==='#'+selected.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(target)requestAnimationFrame(()=>target.scrollIntoView());}
  window.addEventListener('hashchange',selectPrepare);selectPrepare();
}
function printText(t){let a=$('#print-area');if(!a){a=document.createElement('div');a.id='print-area';a.hidden=true;document.body.append(a)}a.textContent=t;a.hidden=false;document.body.classList.add('printing');window.print();document.body.classList.remove('printing');a.hidden=true}
let checklist=[];const checkform=$('#checkform');if(checkform){const base=['確認官方路況、開放及管制資訊','確認路線、時間及折返條件','確認同行者健康與能力','準備飲水及食物','準備適合地形的鞋與衣物','準備離線地圖及備用導航','準備頭燈及備用電力','準備急救用品及緊急保暖用品','留下行程及留守人聯絡計畫','確認最新天候預報'];function count(){const c=$$('#check-items input:checked').length;$('#check-count').textContent=`已勾選 ${c}／${checklist.length} 項`}checkform.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(checkform);checklist=[...base];const ac=f.get('activity');if(ac==='day')checklist.push('確認整日行程補給與回程日照');if(ac==='multi')checklist.push('確認住宿與過夜保暖庇護','規劃多日補給與備用電力');if(f.get('team')==='solo')checklist.push('採保守路線並約定獨行回報與逾時處理');else checklist.push('約定集合與隊伍行進方式');const env={steep:'確認陡坡地形技能及合適裝備',hot:'準備防曬並安排補水休息',rain:'準備防雨用品及防水收納',cold:'準備乾燥備用衣物及低溫防護',dark:'確認低光源照明與備用電池'};f.getAll('env').forEach(x=>checklist.push(env[x]));if(f.get('needs').trim())checklist.push('個人需求：'+f.get('needs').trim());const list=$('#check-items');list.replaceChildren();checklist.forEach(t=>{const label=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.addEventListener('change',count);label.append(c,document.createTextNode(t));list.append(label)});$('#check-output').hidden=false;count()});checkform.addEventListener('change',()=>{$('#check-output').hidden=true});checkform.addEventListener('input',()=>{$('#check-output').hidden=true});function txt(){return '山引｜個人化行前檢核\n'+checklist.map((t,i)=>($$('#check-items input')[i]?.checked?'[✓] ':'[ ] ')+t).join('\n')}$$('[data-action^=check-]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.action;if(a==='check-clear'){$$('#check-items input').forEach(c=>c.checked=false);count()}else if(a==='check-print')printText(txt())}))}
const plan=$('#planform');if(plan){let step=0;const steps=$$('.plan-step',plan),prev=$('#prev'),next=$('#next'),error=$('#plan-error');function preview(){return '山引｜我的登山計畫\n'+$$('fieldset[data-step] label',plan).map(l=>{const f=$('input,select,textarea',l);return l.childNodes[0].textContent+'：'+f.value}).join('\n')}function show(){plan.classList.toggle('confirming',step===5);steps.forEach((s,i)=>s.hidden=i!==step);prev.disabled=step===0;next.hidden=step===5;$('#plan-progress').textContent=`步驟 ${step+1}／6`;error.textContent='';$$('.plan-stages li').forEach((li,i)=>{if(i===step)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});$('[data-action=plan-print]').hidden=step!==5;if(step===5){const container=$('#plan-preview');container.replaceChildren();steps.slice(0,5).forEach(fieldset=>{const card=document.createElement('section');card.className='knowledge';const h=document.createElement('h3');h.textContent=$('legend',fieldset).textContent;card.append(h);$$('label',fieldset).forEach(l=>{const p=document.createElement('p');p.textContent=l.childNodes[0].textContent+'：'+$('input,select,textarea',l).value.replace(/^(\d{4}-\d{2}-\d{2})T/,'$1 ');card.append(p)});container.append(card)})}}function validate(){const fields=$$('input,select,textarea',steps[step]);for(const f of fields){if(!f.value.trim()||!f.checkValidity()){error.textContent='請完整填寫有效資料。';f.reportValidity();return false}}const v=n=>plan.elements[n].value;if(step===2&&!(v('depart')<v('turn')&&v('turn')<=v('return'))){error.textContent='時間順序須為出發早於折返，折返不晚於返回。';return false}if(step===4&&v('report')<v('return')){error.textContent='約定聯絡時間不得早於預計返回時間。';return false}return true}prev.addEventListener('click',()=>{if(step>0){step--;show()}});next.addEventListener('click',()=>{if(step<5&&validate()){step++;show()}});plan.addEventListener('submit',e=>e.preventDefault());$('#reset').addEventListener('click',()=>{if(confirm('確定清除所有計畫資料？')){HTMLFormElement.prototype.reset.call(plan);$('#plan-preview').textContent='';step=0;show();toast('計畫已清除')}});$$('[data-action^=plan-]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.action==='plan-print'&&step===5)printText(preview())}));show()}

// A nested missing URL may set a base URL; scrolling must remain on the current page.
const backTop=$('#back-top');if(backTop)backTop.addEventListener('click',e=>{e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
