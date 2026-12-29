
const $=id=>document.getElementById(id);
let data={days:[],target:300};
try{data=Object.assign(data,JSON.parse(localStorage.getItem('shiftboss')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('shiftboss',JSON.stringify(data))}catch(e){}};
const money=n=>(n<0?'-$':'$')+Math.abs(n).toFixed(2);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const sum=(a,k)=>a.reduce((t,d)=>t+(+d[k]||0),0);
function render(){
  const a=data.days,work=sum(a,'work'),km=work+sum(a,'own'),earn=sum(a,'earn'),fuel=sum(a,'fuel');
  const perKm=km?fuel/km:0,cost=perKm*work,net=earn-cost,timed=a.filter(d=>+d.hrs>0),h=sum(timed,'hrs');
  $('profit').textContent=money(net);$('profit').className='big'+(net<0?' neg':'');
  const rows=[['Earned',money(earn)],['Uber share of fuel',money(cost)],['All fuel bought',money(fuel)],['Uber km',work.toFixed(1)],['Personal km',(km-work).toFixed(1)],['Fuel cost per km',money(perKm)],['Profit per Uber km',work?money(net/work):'–'],['Profit per hour',h?money((sum(timed,'earn')-perKm*sum(timed,'work'))/h):'Add hours'],['Average profit per day',a.length?money(net/a.length):'–']];
  $('stats').innerHTML=rows.map(r=>`<div class="row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  const mon=new Date();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
  const week=a.filter(d=>d.date>=iso(mon)&&d.date<=iso(new Date()));
  const got=sum(week,'earn')-perKm*sum(week,'work'),t=+data.target||300,left=Math.max(0,t-got);
  $('hp').style.width=Math.min(100,left/t*100)+'%';
  $('bossText').textContent=left?`Boss has ${money(left)} of health left.`:'Boss defeated. Legendary week.';
  renderRest();
  $('list').innerHTML=a.map((d,i)=>`<li><span>${d.date}: ${money(+d.earn)}, ${+d.work} Uber km, ${+d.own} personal</span><button data-i="${i}">Delete</button></li>`).join('')||'<li>No days yet. Log your first one above.</li>';
}
$('f').date.value=iso(new Date());
$('f').onsubmit=e=>{e.preventDefault();data.days.unshift(Object.fromEntries(new FormData(e.target)));data.days.sort((x,y)=>y.date.localeCompare(x.date));save();e.target.reset();e.target.date.value=iso(new Date());render()};
$('list').onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;if(e.target.textContent==='Delete'){e.target.textContent='Tap again to delete';return}data.days.splice(i,1);save();render()};
$('target').value=data.target;
$('target').oninput=e=>{data.target=+e.target.value;save();render()};
const acts=[['uber','Uber Eats','#0b7a4b'],['insta','Instagram','#c13584'],['study','Coursera','#2a6fdb'],['gym','Gym','#e07b00'],['cook','Cooking','#c9a400'],['shows','TV shows','#7a4fd1'],['sleep','Sleep','#567']];
data.time=data.time||{};data.exp=data.exp||[];data.dues=data.dues||[];
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
$('tf').innerHTML=acts.map(a=>`<label>${a[1]}<input name="${a[0]}" type="number" min="0" max="24" step="0.25" inputmode="decimal"></label>`).join('')+'<button>Save hours</button>';
const day=d=>Object.assign({},data.time[d]);
function fill(){const d=day($('tdate').value);acts.forEach(a=>$('tf')[a[0]].value=d[a[0]]||'')}
function renderRest(){
  const d=day($('tdate').value),tot=sum(acts.map(a=>({h:d[a[0]]})),'h');
  $('tbar').innerHTML=acts.map(a=>`<div style="width:${(+d[a[0]]||0)/24*100}%;background:${a[2]}"></div>`).join('');
  $('tkey').innerHTML=acts.map(a=>row(`<i class="dot" style="background:${a[2]}"></i>${a[1]}`,(+d[a[0]]||0)+' h')).join('')+row('Not tracked',(24-tot)+' h');
  const from=new Date();from.setDate(from.getDate()-6);
  const wk=Object.keys(data.time).filter(k=>k>=iso(from)&&k<=iso(new Date())).map(k=>data.time[k]);
  $('tweek').innerHTML=acts.map(a=>row(a[1],sum(wk,a[0])+' h')).join('');
  const got=sum(data.days,'earn'),fuel=sum(data.days,'fuel'),spent=sum(data.exp,'amt');
  const of=t=>data.dues.filter(x=>x.type===t);
  const other=sum(of('in'),'paid'),paid=sum(of('bill'),'paid')+sum(of('debt'),'paid'),left=got+other-fuel-spent-paid;
  $('left').textContent=money(left);$('left').className='big'+(left<0?' neg':'');
  $('mstats').innerHTML=row('Uber earnings',money(got))+row('Other money received',money(other))+row('All fuel',money(fuel))+row('Expenses',money(spent))+row('Bills and debts paid',money(paid));
  $('elist').innerHTML=data.exp.map((x,i)=>`<li><span>${x.date}: ${esc(x.what)}, ${money(+x.amt)}</span><button data-x="${i}">Delete</button></li>`).join('');
  const owe=t=>of(t).reduce((n,x)=>n+x.amt-x.paid,0);
  $('dstats').innerHTML=row('Debts still owed',money(owe('debt')))+row('Bills unpaid',money(owe('bill')))+row('Still to come in',money(owe('in')));
  const today=iso(new Date());
  $('dlist').innerHTML=[['debt','Debts'],['bill','Bills'],['in','Incoming money']].map(([t,n])=>`<h2>${n}</h2><ul>`+data.dues.map((x,i)=>{if(x.type!==t)return'';const r=x.amt-x.paid,done=r<0.005;
    return`<li style="flex-wrap:wrap"><span>${esc(x.what)}: ${done?money(x.amt)+', done':money(r)+' left, due '+x.date+(x.date<today?' <b class="neg">overdue</b>':'')}</span><button data-del="${i}">Delete</button>${done?'':`<input style="width:8rem" type="number" step="0.01" min="0.01" value="${r.toFixed(2)}" id="p${i}" aria-label="Amount"><button data-pay="${i}">${t==='in'?'Mark received':'Mark paid'}</button>`}</li>`}).join('')+'</ul>').join('');
}
const confirmTap=b=>{if(b.dataset.ok)return true;b.dataset.ok=1;b.textContent='Tap again to confirm';return false};
$('tdate').value=$('ef').date.value=iso(new Date());
$('tdate').onchange=()=>{$('terr').textContent='';fill();render()};
$('tf').onsubmit=e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));
  if(Object.values(o).reduce((n,v)=>n+(+v||0),0)>24){$('terr').textContent='That adds up to more than 24 hours. Lower something and save again.';return}
  $('terr').textContent='Saved.';data.time[$('tdate').value]=o;save();render()};
$('ef').onsubmit=e=>{e.preventDefault();data.exp.unshift(Object.fromEntries(new FormData(e.target)));save();e.target.reset();e.target.date.value=iso(new Date());render()};
$('df').onsubmit=e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));o.amt=+o.amt;o.paid=0;data.dues.push(o);save();e.target.reset();render()};
const next=(s,r)=>{const d=new Date(s+'T12:00');if(r==='m'){const n=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(n,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}else d.setDate(d.getDate()+ +r);return iso(d)};
$('elist').onclick=e=>{const b=e.target;if(b.dataset.x===undefined||!confirmTap(b))return;data.exp.splice(b.dataset.x,1);save();render()};
$('dlist').onclick=e=>{const b=e.target,k=b.dataset;
  if(k.del!==undefined){if(!confirmTap(b))return;data.dues.splice(k.del,1)}
  else if(k.pay!==undefined){const x=data.dues[k.pay],v=+$('p'+k.pay).value;if(!(v>0))return;x.paid=Math.min(x.amt,x.paid+v);
    if(x.amt-x.paid<0.005&&x.rep){data.dues.push({...x,paid:0,date:next(x.date,x.rep)});x.rep=''}}
  else return;save();render()};
$('mk').onclick=()=>{$('bk').value=JSON.stringify(data);$('bk').select();$('bmsg').textContent='Copy this text and keep it in your notes.'};
$('rs').onclick=e=>{let n;try{n=JSON.parse($('bk').value);if(!Array.isArray(n.days))throw 0}catch(x){$('bmsg').textContent='Paste your full backup text into the box first.';return}
  if(!confirmTap(e.target))return;try{localStorage.setItem('shiftboss',JSON.stringify(n))}catch(x){}location.reload()};
const tab=t=>{document.querySelectorAll('section,nav button').forEach(el=>el.classList.toggle('on',el.id===t||el.dataset.t===t))};
document.querySelector('nav').onclick=e=>{if(e.target.dataset.t)tab(e.target.dataset.t)};
tab('time');fill();
render();
function csv(name, head, rows) {
  const text = [head, ...rows].map(r =>
    r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
  ).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type: 'text/csv'}));
  a.download = name;
  a.click();
}
const btn = document.createElement('button');
btn.textContent = 'analyse for BI';
btn.onclick = () => {
  csv('lekalu.csv', ['date','earned','uber_km','personal_km','fuel','hours'],
    data.days.map(d => [d.date, d.earn, d.work, d.own, d.fuel, d.hrs]));
  csv('time.csv', ['date','activity','hours'],
    Object.entries(data.time).flatMap(([date, t]) =>
      Object.entries(t).map(([k, v]) => [date, k, v || 0])));
  csv('money.csv', ['date','type','name','amount','paid'], [
    ...data.exp.map(x => [x.date, 'expense', x.what, x.amt, x.amt]),
    ...data.dues.map(x => [x.date, x.type, x.what, x.amt, x.paid])]);
};
document.getElementById('money').appendChild(btn);
data.jobs = data.jobs || [];

function renderJobs() {
  $('jlist').innerHTML = data.jobs.map((j, i) => `<tr>
    <td>${esc(j.job)}</td>
    <td>${esc(j.date)}</td>
    <td><select data-i="${i}" data-k="heard">
      <option ${j.heard === 'No' ? 'selected' : ''}>No</option>
      <option ${j.heard === 'Yes' ? 'selected' : ''}>Yes</option>
    </select></td>
    <td><input data-i="${i}" data-k="note" value="${esc(j.note)}"></td>
    <td><button data-del="${i}">Delete</button></td>
  </tr>`).join('');
}

$('jf').date.value = iso(new Date());

$('jf').onsubmit = e => {
  e.preventDefault();
  data.jobs.unshift(Object.fromEntries(new FormData(e.target)));
  save();
  e.target.reset();
  e.target.date.value = iso(new Date());
  renderJobs();
};

$('jlist').onchange = e => {
  const { i, k } = e.target.dataset;
  data.jobs[i][k] = e.target.value;
  save();
};

$('jlist').onclick = e => {
  const i = e.target.dataset.del;
  if (i === undefined || !confirmTap(e.target)) return;
  data.jobs.splice(i, 1);
  save();
  renderJobs();
};

renderJobs();