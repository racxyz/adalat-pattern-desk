
const G='अदालत';
const pick=(rows,p)=>rows.filter(r=>(!p.group||r.group===p.group)&&(!p.path||r.path===p.path)&&(!p.ttype||r.ttype===p.ttype));
dash.calc('view',{inputs:['cases'],title:'चुने हुए मामले',description:'ऊपर के फ़िल्टर के बाद बचे मामले।',fn:(cases)=>{const p=dash.params();return cases.filter(r=>(!p.group||r.group===p.group)&&(!p.path||r.path===p.path)&&(!p.ttype||r.ttype===p.ttype));}});
dash.calc('kpi',{inputs:['view'],title:'मुख्य गिनती',description:'चुने हुए मामलों की गिनती; एक व्यक्ति एक ही बार गिना गया।',fn:(view)=>{const people=new Set();view.forEach(r=>String(r.people||'').split('|').forEach(x=>x&&people.add(x)));const court=view.filter(r=>r.path==='अदालत').length;return [{total:view.length,people:people.size,court,off:view.length-court}];}});
dash.calc('patterns',{inputs:['view'],title:'पैटर्न',description:'तय नियमों से निकले पैटर्न: कितने में से कितने मामलों में बात मिली।',fn:(view)=>{
 const out=[];const add=(id,hit,base,title,alt,next)=>{if(hit.length>=2&&base.length)out.push({id,n:hit.length,of:base.length,title,alt,next,ids:hit.map(r=>r.id).join('|')});};
 const court=view.filter(r=>r.path==='अदालत');
 const top=(rows,key)=>{const m={};rows.forEach(r=>{if(r[key])m[r[key]]=(m[r[key]]||0)+1;});return Object.entries(m).sort((a,b)=>b[1]-a[1])[0];};
 const st=top(court,'state');
 if(st)add('place',court.filter(r=>r.state===st[0]),court,'सबसे ज़्यादा मुक़दमे '+st[0]+' में दायर हुए',st[0]==='गुजरात'?'अदाणी समूह का मुख्यालय अहमदाबाद में है, इसलिए वहाँ केस करना सामान्य भी हो सकता है।':'राजधानी में मीडिया संस्थान ज़्यादा हैं, इसलिए वहाँ केस ज़्यादा होना सामान्य हो सकता है।','प्रतिवादी कहाँ रहते हैं और हर पेशी पर कितना ख़र्च और समय लगा?');
 const ppl={};view.forEach(r=>String(r.people||'').split('|').forEach(x=>{if(x)(ppl[x]=ppl[x]||[]).push(r);}));
 const pp=Object.entries(ppl).sort((a,b)=>b[1].length-a[1].length)[0];
 if(pp)add('repeat',pp[1],view,'एक ही नाम बार-बार: '+pp[0],'वे इन कंपनियों पर लगातार लिखते रहे हैं, इसलिए उनका नाम ज़्यादा आना स्वाभाविक भी हो सकता है।','हर मामले में मूल ख़बर ग़लत साबित हुई या सिर्फ़ मुक़दमा चलता रहा?');
 const known=court.filter(r=>r.exparte==='हाँ'||r.exparte==='नहीं');
 add('exparte',known.filter(r=>r.exparte==='हाँ'),known,'दूसरे पक्ष को सुने बिना रोक','डीपफ़ेक जैसे मामलों में अदालत तुरंत रोक को ज़रूरी मान सकती है।','क्या आदेश में सुप्रीम कोर्ट की 2024 की ब्लूमबर्ग कसौटी पर कारण लिखे गए?');
 const off=view.filter(r=>r.path!=='अदालत'),recent=off.filter(r=>r.iso>='2025-09');
 add('off',recent,off,'नोटिस और पुलिस वाले मामले ज़्यादातर सितंबर 2025 के बाद के','पुराने नोटिस शायद कभी सार्वजनिक ही नहीं हुए, इसलिए बढ़ोतरी असल से बड़ी दिख सकती है।','नोटिस किस क़ानूनी धारा में गया, और क्या कोई FIR या अदालती आदेश था?');
 const up=view.filter(r=>r.upper);
 add('upper',up.filter(r=>r.upper==='राहत मिली'),up,'ऊपर की अदालत में जाने पर राहत','हारने वाले कई लोग अपील ही नहीं करते, इसलिए यह अनुपात सब पर लागू नहीं होता।','रोक लगने और हटने के बीच कितने दिन ख़बर बंद रही?');
 const big=court.filter(r=>r.ttype==='बड़ा कारोबारी मीडिया');
 add('settle',big.filter(r=>r.result==='समझौता'),big,'बड़े कारोबारी मीडिया के केस समझौते पर ख़त्म','समझौते की शर्तें सार्वजनिक नहीं हैं; ख़बर में सुधार भी एक वजह हो सकती है।','समझौते के बाद क्या मूल ख़बर बदली, हटी या वैसी ही रही?');
 const nt=view.filter(r=>String(r.route).includes('AQUILAW')),an=view.filter(r=>r.path==='कानूनी नोटिस');
 add('firm',nt,an,'एक ही लॉ फ़र्म, एक ही माँग: बिना शर्त माफ़ी','कंपनियाँ आम तौर पर एक ही लॉ फ़र्म रखती हैं और नोटिस की भाषा भी मानक होती है।','क्या और लोगों को भी इसी फ़र्म का नोटिस मिला और उन्होंने चुपचाप पोस्ट हटा दी?');
 return out.map(r=>({...r,strength:r.of>=10?'आधार: 10+':r.of>=5?'आधार: 5 से 9':'आधार: बहुत छोटा'}));}});
dash.calc('castecalc',{inputs:['years'],title:'2020 से 2024 का बदलाव',description:'लंबित और सज़ा वाले केसों में बदलाव, और हर सज़ा पर लंबित केस।',fn:(years)=>{const a=years.find(r=>String(r.year)==='2020'),b=years.find(r=>String(r.year)==='2024');if(!a||!b)return [];const pc=(x,y)=>Math.round((y/x-1)*100)+'%';return [{pend:pc(+a.pending,+b.pending),conv:pc(+a.convicted,+b.convicted),ratio:Math.round(+b.pending/+b.convicted),ratio0:Math.round(+a.pending/+a.convicted)}];}});

const el=(t,txt,c)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e;};
const ok=id=>{const g=dash.data(id);return g.status==='ok'?g.data:null;};
const link=r=>{if(!/^https?:\/\//.test(r.url||''))return document.createTextNode(r.source||'');const a=el('a',r.source);a.href=r.url;a.target='_blank';a.rel='noopener';return a;};
const root=document.querySelectorAll('.apd');root.forEach(r=>[0,1,2].forEach(i=>r.style.setProperty('--k'+i,dash.colors[i])));

/* tabs */
const secs=['pattern','cases','supreme','caste','leads'];
function go(id){if(!secs.includes(id))id='pattern';secs.forEach(s=>document.querySelectorAll('#'+s).forEach(e=>{e.hidden=s!==id;}));
 document.querySelectorAll('.apd .tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.to===id));
 document.querySelectorAll('#filters').forEach(e=>{e.style.display=(id==='pattern'||id==='cases')?'':'none';});}
document.querySelectorAll('.apd .tab').forEach(b=>b.addEventListener('click',()=>{go(b.dataset.to);dash.setLink(b.dataset.to);}));
if(secs.includes(location.hash.slice(1)))go(location.hash.slice(1));

/* filters */
const sel=(name,key,all)=>dash.draw(name,s=>{const rows=ok('cases')||[];s.replaceChildren(new Option(all,''),...[...new Set(rows.map(r=>r[key]))].map(v=>new Option(v,v)));s.value=dash.params()[key]||'';s.onchange=()=>dash.setParams({[key]:s.value});});
sel('fgroup','group','सब');sel('fpath','path','सब रास्ते');sel('ftype','ttype','सब');
document.querySelectorAll('#reset').forEach(b=>b.addEventListener('click',()=>dash.resetParams()));

dash.draw('lead',s=>{const p=ok('patterns'),v=ok('view');if(!p||!v){s.textContent='—';return;}
 if(!p.length){s.textContent='इस चुनाव में पैटर्न बनाने लायक मामले नहीं हैं। फ़िल्टर हटाकर देखें।';return;}
 const a=p.slice().sort((x,y)=>y.of-x.of||y.n-x.n).filter(x=>x.id!=='repeat')[0]||p[0],r=p.find(x=>x.id==='repeat');
 s.textContent=a.title+' ('+a.of+' में '+a.n+')।'+(r?' '+r.title.replace('एक ही नाम बार-बार: ','')+' का नाम '+r.n+' मामलों में है।':'');});
['total','people','court','off'].forEach(f=>dash.draw({total:'k_total',people:'k_people',court:'k_court',off:'k_off'}[f],e=>{const k=ok('kpi');e.textContent=k&&k[0]?k[0][f]:'—';}));

let cur=null;
dash.draw('pats',box=>{const p=ok('patterns');if(!p){box.textContent='—';return;}
 if(!p.length){box.replaceChildren(el('p','इस चुनाव में दोहराव नहीं मिला।','mut'));return;}
 if(!p.some(x=>x.id===cur))cur=p[0].id;
 box.replaceChildren(...p.map(x=>{const b=el('button',null,'pat');b.type='button';b.setAttribute('aria-pressed',x.id===cur);
  const L=el('span'),big=el('span',null,'big'),n=el('span',x.n),o=el('span',x.of);n.dataset.source=o.dataset.source='patterns';n.dataset.field='n';o.dataset.field='of';n.dataset.where=o.dataset.where='id='+x.id;
  big.append(n,' / ',o);L.append(big,el('span',x.strength,'st'));const R=el('span');R.append(el('h3',x.title));R.append(el('span','पर ध्यान दें: '+x.alt,'st'));b.append(L,R);
  b.onclick=()=>{cur=x.id;dash.draw('pats');dash.draw('brief');if(innerWidth<=800)document.querySelectorAll('#h-brief').forEach(h=>h.scrollIntoView({block:'start'}));};return b;}));});

dash.draw('brief',box=>{const p=ok('patterns'),v=ok('view');if(!p||!v){box.textContent='—';return;}
 const x=p.find(y=>y.id===cur)||p[0];if(!x){box.replaceChildren(el('p','पहले ऐसा फ़िल्टर चुनें जिसमें पैटर्न बने।','mut'));return;}
 const hit=v.filter(r=>x.ids.split('|').includes(r.id));
 const sec=(h,items)=>{const d=el('div');d.append(el('h3',h));if(Array.isArray(items)){const u=el('ul');items.forEach(i=>{const li=el('li');li.append(i);u.append(li);});d.append(u);}else d.append(el('p',items));return d;};
 const checks=['मूल आदेश या नोटिस की प्रति, सिर्फ़ उसकी ख़बर नहीं','कंपनी, उसके वकील और जिसे नोटिस मिला, तीनों का पक्ष','eCourts पर केस की ताज़ा स्थिति'];
 const h=el('h2',x.title),sum=el('p','सूची के '+x.of+' मामलों में से '+x.n+' में यह बात दिखती है।'+(x.of<5?' इतने कम मामलों पर इसे अभी सिर्फ़ सुराग मानें।':''));
 const ev=hit.map(r=>{const s=el('span',r.when+': '+r.plaintiff+' बनाम '+r.target+'। '+r.outcome+'। ');s.append(link(r));return s;});
 const btn=el('button','आइडिया कॉपी करें','btn');btn.type='button';
 btn.onclick=async()=>{const t=[x.title,sum.textContent,'','सबूत:',...hit.map(r=>'- '+r.when+': '+r.plaintiff+' बनाम '+r.target+'। '+r.outcome+' ('+r.source+': '+r.url+')'),'','मुख्य सवाल: '+x.next,'दूसरी संभावित वजह: '+x.alt,'','छापने से पहले:',...checks.map(c=>'- '+c)].join('\n');
  try{await navigator.clipboard.writeText(t);btn.textContent='कॉपी हो गया';}catch{const a=el('textarea');a.rows=8;a.value=t;a.setAttribute('aria-label','आइडिया का पाठ');btn.replaceWith(a);a.focus();a.select();}};
 const w=el('div');w.append(btn);
 box.replaceChildren(h,sum,sec('मुख्य सवाल',x.next),sec('सबूत',ev),sec('दूसरी संभावित वजह',x.alt),sec('छापने से पहले जाँचें',checks),w);});

function tipIn(box){const t=el('div',null,'tip');t.hidden=true;box.append(t);return {show(ev,txt){t.textContent=txt;t.hidden=false;const b=box.getBoundingClientRect();let x=ev.clientX-b.left+12;t.style.left=Math.max(0,Math.min(x,b.width-t.offsetWidth))+'px';t.style.top=Math.max(0,ev.clientY-b.top-t.offsetHeight-10)+'px';},hide(){t.hidden=true;}};}
function frame(box,h,label){box.replaceChildren();const w=box.clientWidth||320;const svg=d3.select(box).append('svg').attr('viewBox',`0 0 ${w} ${h}`).attr('height',h).attr('role','img').attr('aria-label',label);return {w,svg,tip:tipIn(box)};}
dash.draw('years',box=>{const v=ok('view');if(!v){box.textContent='—';return;}
 const ks=['अदालत','कानूनी नोटिस','पुलिस या सरकार'],ys=d3.range(2017,2027),h=230;
 const data=ys.map(y=>{const o={y};ks.forEach(k=>o[k]=v.filter(r=>r.iso.slice(0,4)===String(y)&&r.path===k).length);o.t=d3.sum(ks,k=>o[k]);return o;});
 const {w,svg,tip}=frame(box,h,'2017 से 2026 तक हर साल के मामले, रास्ते के हिसाब से');
 const x=d3.scaleBand(ys,[0,w]).padding(.25),y=d3.scaleLinear([0,Math.max(1,d3.max(data,d=>d.t))],[h-26,20]);
 d3.stack().keys(ks)(data).forEach((s,i)=>svg.append('g').selectAll('rect').data(s.filter(d=>d[1]>d[0])).join('rect').attr('x',d=>x(d.data.y)).attr('width',x.bandwidth()).attr('y',d=>y(d[1])).attr('height',d=>Math.max(1,y(d[0])-y(d[1])-1.5)).style('fill',dash.colors[i]).on('pointermove',(e,d)=>tip.show(e,d.data.y+', '+ks[i]+': '+d.data[ks[i]])).on('pointerleave',()=>tip.hide()));
 svg.append('g').selectAll('text').data(data.filter(d=>d.t)).join('text').attr('x',d=>x(d.y)+x.bandwidth()/2).attr('y',d=>y(d.t)-6).attr('text-anchor','middle').text(d=>d.t);
 svg.append('line').attr('x2',w).attr('y1',h-26).attr('y2',h-26).style('stroke','var(--ui-chart-axis)');
 svg.append('g').selectAll('text').data(ys).join('text').attr('x',d=>x(d)+x.bandwidth()/2).attr('y',h-8).attr('text-anchor','middle').text(d=>w<420?"’"+String(d).slice(2):d);});

/* case table */
let q='';
document.querySelectorAll('#q').forEach(i=>i.addEventListener('input',()=>{q=i.value.trim();dash.draw('rows');dash.draw('norows');}));
const found=()=>(ok('view')||[]).filter(r=>!q||Object.values(r).join(' ').includes(q)).sort((a,b)=>a.iso<b.iso?1:-1);
const cells=(r,fs)=>{const tr=el('tr');tr.dataset.key=r.id;fs.forEach(([f,c])=>{const td=el('td',null,c);f==='source'?td.append(link(r)):td.append(r[f]||'');tr.append(td);});return tr;};
dash.draw('rows',b=>b.replaceChildren(...found().map(r=>cells(r,[['when','n'],['plaintiff'],['target'],['court'],['judge'],['said','w'],['outcome','w'],['exparte'],['evidence'],['source']]))));
dash.draw('norows',e=>{e.textContent=ok('view')&&!found().length?'इस खोज से कोई मामला नहीं मिला। शब्द या फ़िल्टर बदलें।':'';});

/* SC */
let area='';
dash.draw('farea',s=>{s.replaceChildren(new Option('सब विषय',''),...[...new Set((ok('sc')||[]).map(r=>r.area))].map(v=>new Option(v,v)));s.value=area;s.onchange=()=>{area=s.value;dash.draw('scrows');};});
dash.draw('scrows',b=>b.replaceChildren(...(ok('sc')||[]).filter(r=>!area||r.area===area).sort((a,c)=>a.iso<c.iso?1:-1).map(r=>cells(r,[['when','n'],['case'],['bench'],['holding','w'],['effect'],['question','w'],['source']]))));
dash.calc('sccalc',{inputs:['sc'],title:'SC/ST एक्ट के फ़ैसलों का असर',description:'सूची में एक्ट का दायरा सीमित करने और पीड़ित की सुरक्षा मज़बूत करने वाले फ़ैसले।',fn:(sc)=>{const a=sc.filter(r=>r.area==='SC/ST एक्ट');return [{all:a.length,narrow:a.filter(r=>r.effect==='एक्ट का दायरा सीमित').length,strong:a.filter(r=>r.effect==='पीड़ित की सुरक्षा मज़बूत').length}];}});
dash.draw('sclead',s=>{const k=ok('sccalc');if(!k||!k[0]){s.textContent='—';return;}s.textContent='सूची में SC/ST एक्ट के '+k[0].all+' फ़ैसले हैं: '+k[0].narrow+' ने अपराध का दायरा सीमित किया, '+k[0].strong+' ने पीड़ित की सुरक्षा मज़बूत की। सबसे ज़्यादा बहस एक शर्त पर है: क्या अपमान "लोगों की नज़र में" हुआ?';});

/* caste */
[['g_pend','pend'],['g_conv','conv'],['g_ratio','ratio'],['g_ratio0','ratio0']].forEach(([n,f])=>dash.draw(n,e=>{const k=ok('castecalc');e.textContent=k&&k[0]?k[0][f]:'—';}));
const fmt=n=>Number(n).toLocaleString('en-IN');
const cols=(name,f,ci)=>dash.draw(name,box=>{const d=ok('years');if(!d){box.textContent='—';return;}const h=240,{w,svg,tip}=frame(box,h,'2020 से 2024 तक हर साल की संख्या');
 const x=d3.scaleBand(d.map(r=>r.year),[0,w]).padding(.3),y=d3.scaleLinear([0,d3.max(d,r=>+r[f])],[h-26,22]);
 const txt=r=>(f==='pending'&&r.approx?'लगभग ':'')+fmt(r[f]);
 svg.selectAll('rect').data(d).join('rect').attr('x',r=>x(r.year)).attr('width',x.bandwidth()).attr('y',r=>y(+r[f])).attr('height',r=>h-26-y(+r[f])).style('fill',dash.colors[ci]).style('opacity',r=>f==='pending'&&r.approx?.55:1).on('pointermove',(e,r)=>tip.show(e,r.year+': '+txt(r))).on('pointerleave',()=>tip.hide());
 svg.append('g').selectAll('text').data(d).join('text').attr('x',r=>x(r.year)+x.bandwidth()/2).attr('y',r=>y(+r[f])-6).attr('text-anchor','middle').text(r=>f==='pending'?(+r[f]/1e5).toFixed(2)+' लाख':fmt(r[f]));
 svg.append('g').selectAll('text').data(d).join('text').attr('x',r=>x(r.year)+x.bandwidth()/2).attr('y',h-8).attr('text-anchor','middle').text(r=>r.year);});
cols('pend','pending',0);cols('conv','convicted',0);
let met='rate';
document.querySelectorAll('#metric').forEach(s=>s.addEventListener('change',()=>{met=s.value;dash.draw('states');}));
dash.draw('stlead',s=>{const d=ok('states');if(!d){s.textContent='—';return;}const a=d3.greatest(d,r=>+r.cases),b=d3.greatest(d,r=>+r.rate);s.textContent='सबसे ज़्यादा मामले '+a.state+' में दर्ज हुए ('+fmt(a.cases)+'), पर आबादी के हिसाब से दर '+b.state+' की सबसे ऊँची है ('+b.rate+')। कम दर का मतलब कम अत्याचार नहीं, कम रिपोर्टिंग भी हो सकता है।';});
dash.draw('states',box=>{const all=ok('states');if(!all){box.textContent='—';return;}const d=all.slice().sort((a,b)=>+b[met]-+a[met]).slice(0,12),rh=28,{w,svg,tip}=frame(box,d.length*rh+4,'राज्यों की तुलना, 2023');
 const lab=svg.append('g').selectAll('text').data(d).join('text').attr('y',(r,i)=>i*rh+18).text(r=>r.state);const m=d3.max(lab.nodes(),n=>n.getComputedTextLength())+12;
 const x=d3.scaleLinear([0,d3.max(d,r=>+r[met])],[0,Math.max(40,w-m-60)]);
 svg.append('g').selectAll('rect').data(d).join('rect').attr('x',m).attr('y',(r,i)=>i*rh+5).attr('height',18).attr('width',r=>x(+r[met])).style('fill',dash.colors[0]).on('pointermove',(e,r)=>tip.show(e,r.state+': '+fmt(r.cases)+' मामले, दर '+r.rate)).on('pointerleave',()=>tip.hide());
 svg.append('g').selectAll('text').data(d).join('text').attr('x',r=>m+x(+r[met])+6).attr('y',(r,i)=>i*rh+18).text(r=>met==='rate'?r.rate:fmt(r.cases));});

/* leads */
document.querySelectorAll('#leadform').forEach(f=>f.addEventListener('submit',async ev=>{ev.preventDefault();const row={};new FormData(f).forEach((v,k)=>row[k]=String(v).slice(0,2000));row.at=new Date().toISOString();let saved=true;
 try{DESK.addLead(row);f.reset();}catch{saved=false;}
 document.querySelectorAll('#unsaved').forEach(p=>{p.hidden=saved;});}));
dash.draw('leadlist',box=>{const d=ok('myleads');if(!d||!d.length){box.replaceChildren(el('p','अभी कोई सुराग नहीं जोड़ा गया। ऊपर पहला नोटिस दर्ज करें।','mut'));return;}
 box.replaceChildren(...d.slice().sort((a,b)=>String(a.at)<String(b.at)?1:-1).map(r=>{const c=el('div',null,'brief');c.style.marginTop='10px';c.append(el('h3',[r.who,r.from&&('भेजने वाला: '+r.from),r.via,r.day].filter(Boolean).join(' · ')),el('p',r.said||''));if(r.link)c.append(link({source:r.link,url:r.link}));return c;}));});

