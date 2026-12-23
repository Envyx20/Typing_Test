const $=id=>document.getElementById(id);

/* ---------- Text pools ---------- */
const POOL={
Easy:["The sun is warm and the sky is blue.","We like to walk in the park after lunch.","A small cat sat on the red mat.","She has a new book to read at home.","The boy can run and jump very high.","Rain fell on the roof all night long.","My friend made a cup of hot tea.","Birds sing when the day starts.","He rode his bike down the long road.","They play games with the dog each day."],
Medium:["Practice builds speed, but accuracy builds confidence.","The library stays quiet while students prepare for their exams.","A good plan today is better than a perfect plan next week.","Our team finished the project before the deadline arrived.","Travelers often discover that the best views require patience.","Clear writing helps readers understand difficult ideas quickly.","The market opens early, filled with fresh fruit and lively voices.","Every keyboard has its own rhythm once your fingers learn it.","Small habits, repeated daily, can change the way we work."],
Hard:["The committee approved 47 of 63 proposals; however, funding remained limited.","\"Why optimize now?\" she asked, reviewing the 2,048-line script.","Quantum researchers juxtaposed their hypotheses against unexpected anomalies.","Invoice #8391 totals $1,276.50 (including a 12% service charge).","Her extraordinary perseverance exemplified the organization's philosophy.","At 6:45 a.m., the expedition's altimeter read 3,920 meters.","Zealous jurors quickly examined the bewildering, complex evidence.","Update the config: set max_retries=5 & timeout=30, then redeploy!"]};

/* ---------- Saved data ---------- */
let data={history:[],sound:true,light:false},canSave=true;
try{const s=JSON.parse(localStorage.getItem('typerush'));if(s&&Array.isArray(s.history))data=s}catch(e){}
function save(){try{localStorage.setItem('typerush',JSON.stringify(data))}catch(e){canSave=false}}

/* ---------- Sound ---------- */
let audio;
function beep(freq,len=.04,vol=.04){
 if(!data.sound)return;
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();
 const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.value=vol;
 o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+len)}catch(e){}
}

/* ---------- Test state ---------- */
let level='Easy',duration=30,custom='',text='',typed='',state='idle',good=0,wrong=0,startAt=0,ticker,counter,last=-1;
const input=$('input'),box=$('text'),cover=$('cover');
const clean=s=>s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-');
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
function chunk(){return level==='Custom'?custom:shuffle(POOL[level]).slice(0,5).join(' ')}
function addText(s){
 const start=text.length;text+=s;
 for(let i=start;i<text.length;i++){const e=document.createElement('span');e.textContent=text[i];box.appendChild(e)}
}
function newText(){
 const old=text;text='';box.textContent='';
 let next=chunk();while(level!=='Custom'&&old.startsWith(next))next=chunk();
 addText(next);reset();
}
function reset(){
 clearInterval(ticker);clearInterval(counter);
 state='idle';typed='';input.value='';good=wrong=0;input.blur();
 [...box.children].forEach(e=>e.className='');
 if(box.firstChild)box.firstChild.className='cur';
 box.scrollTop=0;
 $('clock').textContent=duration+'s';$('live').textContent='0 WPM, 100% accuracy';
 cover.hidden=false;cover.className='';
 cover.textContent=text?'Press Enter or tap here to start':'Add your custom text above first';
 $('result').hidden=true;
}
function countdown(){
 if(!text){$('custom').focus();return}
 reset();state='count';let n=3;
 input.focus({preventScroll:true});
 cover.className='count';cover.textContent=n;beep(440,.12);
 counter=setInterval(()=>{
  if(--n){cover.textContent=n;beep(440,.12);return}
  clearInterval(counter);state='ready';cover.hidden=true;input.value='';beep(880,.2);input.focus({preventScroll:true});
 },1000);
}
const correctNow=()=>[...typed].filter((c,i)=>c===text[i]).length;
const accuracy=()=>good+wrong?Math.round(good/(good+wrong)*1000)/10:100;
function tick(){
 const sec=(performance.now()-startAt)/1000;
 if(sec>=duration)return finish();
 $('clock').textContent=Math.ceil(duration-sec)+'s';
 $('live').textContent=`${sec<1?0:Math.round(correctNow()/5/(sec/60))} WPM, ${accuracy()}% accuracy`;
}
input.addEventListener('input',()=>{
 if(state!=='ready'&&state!=='run'){input.value='';return}
 if(state==='run'&&performance.now()-startAt>=duration*1000)return finish();
 const value=clean(input.value).replace(/\n/g,' ').slice(0,text.length);
 if(state==='ready'){if(!value)return;state='run';startAt=performance.now();ticker=setInterval(tick,100)}
 let p=0;while(p<value.length&&value[p]===typed[p])p++;
 for(let i=p;i<value.length;i++){
  if(value[i]===typed[i])continue;
  if(value[i]===text[i]){good++;beep(620)}else{wrong++;beep(160,.09,.08)}
 }
 const end=Math.max(value.length,typed.length);typed=value;
 while(text.length-typed.length<150)addText(' '+chunk());
 const s=box.children;
 for(let i=p;i<=end&&i<s.length;i++)s[i].className=i<typed.length?(typed[i]===text[i]?'ok':'bad'):i===typed.length?'cur':'';
 const cur=s[typed.length];
 if(cur)box.scrollTop=Math.max(0,cur.offsetTop-cur.offsetHeight*1.5);
 tick();
});
['paste','drop'].forEach(t=>input.addEventListener(t,e=>e.preventDefault()));
['click','keyup','select'].forEach(t=>input.addEventListener(t,()=>input.setSelectionRange(input.value.length,input.value.length)));

/* ---------- Results ---------- */
const cards=list=>list.map(([v,l])=>`<div class="card"><strong>${v}</strong><span>${l}</span></div>`).join('');
const best=k=>data.history.length?Math.max(...data.history.map(r=>r[k])):null;
const show=(v,unit='')=>v===null?'–':v+unit;
function finish(){
 if(state!=='run')return;
 clearInterval(ticker);state='done';input.blur();beep(990,.4,.08);
 const r={wpm:Math.round(correctNow()/5/(duration/60)),acc:accuracy(),good,wrong,dur:duration,level,date:Date.now()};
 const previous=best('wpm');
 data.history.push(r);data.history=data.history.slice(-200);save();
 $('clock').textContent='0s';$('live').textContent=`${r.wpm} WPM, ${r.acc}% accuracy`;
 cover.hidden=false;cover.className='';cover.textContent='Time! Press Enter to go again';
 $('resultTitle').textContent=(previous===null||r.wpm>previous?'New personal best!':'Your results')+(canSave?'':' (could not be saved in this browser)');
 $('resultGrid').innerHTML=cards([[r.wpm,'WPM'],[r.acc+'%','Accuracy'],[good,'Correct characters'],[wrong,'Incorrect characters'],[good+wrong,'Total typed'],[duration+'s','Duration']]);
 $('result').hidden=false;$('result').scrollIntoView({block:'nearest'});
}

/* ---------- Statistics ---------- */
function chart(key,color,unit){
 const v=data.history.slice(-30).map(r=>r[key]);
 if(!v.length)return '<p class="hint">Finish a test to see your chart.</p>';
 const max=key==='acc'?100:Math.max(10,...v),x=i=>v.length<2?320:45+i*575/(v.length-1),y=n=>160-n/max*140;
 return `<svg viewBox="0 0 640 185" role="img" aria-label="Last ${v.length} results">
 ${[0,.5,1].map(f=>`<line x1="45" x2="620" y1="${y(max*f)}" y2="${y(max*f)}" stroke="var(--line)"/><text x="6" y="${y(max*f)+4}">${Math.round(max*f)}${unit}</text>`).join('')}
 <polyline fill="none" stroke="var(${color})" stroke-width="2.5" points="${v.map((n,i)=>x(i)+','+y(n)).join(' ')}"/>
 ${v.map((n,i)=>`<circle cx="${x(i)}" cy="${y(n)}" r="4" fill="var(${color})"><title>${n}${unit}</title></circle>`).join('')}
 <text x="45" y="180">Oldest to newest (last ${v.length})</text></svg>`;
}
function renderStats(){
 const h=data.history,avg=h.length?Math.round(h.reduce((a,r)=>a+r.wpm,0)/h.length):null;
 $('bests').innerHTML=cards([[show(best('wpm')),'Best WPM'],[show(best('acc'),'%'),'Best accuracy']]);
 $('summary').innerHTML=cards([[show(best('wpm')),'Best WPM'],[show(avg),'Average WPM'],[h.length,'Tests completed']]);
 $('wpmChart').innerHTML=chart('wpm','--blue','');
 $('accChart').innerHTML=chart('acc','--purple','%');
 $('history').innerHTML=h.length?'<table><tr><th>Date</th><th>WPM</th><th>Accuracy</th><th>Correct / wrong</th><th>Time</th><th>Level</th></tr>'+
  [...h].reverse().map(r=>`<tr><td>${new Date(r.date).toLocaleString()}</td><td>${+r.wpm}</td><td>${+r.acc}%</td><td>${+r.good} / ${+r.wrong}</td><td>${+r.dur}s</td><td>${['Easy','Medium','Hard','Custom'].includes(r.level)?r.level:''}</td></tr>`).join('')+'</table>':'<p class="hint">No results yet.</p>';
 $('clear').hidden=!h.length;$('clear').textContent='Clear history';
}

/* ---------- Controls ---------- */
function view(name){
 reset();['home','test','stats'].forEach(v=>$(v).hidden=v!==name);
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===name));
 renderStats();
}
function options(el,list,get,set,suffix){
 list.forEach(v=>{const b=document.createElement('button');b.textContent=v+suffix;b.onclick=()=>{set(v);mark()};el.appendChild(b)});
 function mark(){[...el.children].forEach((b,i)=>{b.classList.toggle('on',list[i]===get());b.setAttribute('aria-pressed',list[i]===get())})}
 mark();
}
options($('levels'),['Easy','Medium','Hard','Custom'],()=>level,v=>{level=v;$('customBox').hidden=v!=='Custom';text='';if(v!=='Custom'||custom)newText();else{box.textContent='';reset()}},'');
options($('times'),[15,30,60,120],()=>duration,v=>{duration=v;reset()},'s');
$('useCustom').onclick=()=>{
 const s=clean($('custom').value).replace(/\s+/g,' ').trim();
 if(s.length<10){$('msg').textContent='Enter at least 10 characters.';return}
 custom=s;text='';newText();$('msg').textContent='Custom text loaded.';
};
function prefs(){
 document.body.classList.toggle('light',data.light);
 $('themeBtn').textContent=data.light?'Dark mode':'Light mode';
 $('soundBtn').textContent=data.sound?'Sound: on':'Sound: off';
}
$('soundBtn').onclick=()=>{data.sound=!data.sound;save();prefs();beep(620)};
$('themeBtn').onclick=()=>{data.light=!data.light;save();prefs()};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
$('startHome').onclick=()=>{view('test');countdown()};
$('startBtn').onclick=cover.onclick=$('restart').onclick=countdown;
$('newText').onclick=()=>{if(text)newText()};
$('clear').onclick=e=>{
 if(e.target.textContent==='Clear history'){e.target.textContent='Click again to delete all results';return}
 data.history=[];save();renderStats();
};
document.addEventListener('keydown',e=>{
 if($('test').hidden)return;
 if(e.key==='Escape'){e.preventDefault();countdown()}
 else if(e.key==='Tab'&&document.activeElement===input&&!e.shiftKey){e.preventDefault();newText()}
 else if(e.key==='Enter'&&!['BUTTON','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();countdown()}
 else if(e.key==='Enter'&&e.target===input){e.preventDefault();if(state==='done'||state==='idle')countdown()}
});

prefs();newText();view('home');
