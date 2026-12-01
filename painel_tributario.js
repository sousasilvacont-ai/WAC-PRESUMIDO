
(() => {
'use strict';
const round=v=>Math.round((v+Number.EPSILON*Math.max(1,Math.abs(v)))*100)/100;
const limits=[180000,360000,720000,1800000,3600000];
const A={
 III:[[.06,0],[.112,9360],[.135,17640],[.16,35640],[.21,125640]],
 V:[[.155,0],[.18,4500],[.195,9900],[.205,17100],[.23,62100]]
};
const rates={
 III:[[4,3.5,12.82,2.78,43.4,33.5],[4,3.5,14.05,3.05,43.4,32],[4,3.5,13.64,2.96,43.4,32.5],[4,3.5,13.64,2.96,43.4,32.5],[4,3.5,12.82,2.78,43.4,33.5]],
 V:[[25,15,14.1,3.05,28.85,14],[23,15,14.1,3.05,27.85,17],[24,15,14.92,3.23,23.85,19],[21,15,15.74,3.41,23.85,21],[23,12.5,14.1,3.05,23.85,23.5]]
};
function share(total,w){
 const n=Math.round(total*100), raw=w.map(x=>x*n), v=raw.map(Math.floor), t=v.reduce((a,b)=>a+b,0);
 const keys=raw.map((x,i)=>[x-v[i],i]).sort((a,b)=>b[0]-a[0]);
 if(t>n+1 || n-t>7)throw Error('Invalid distribution');
 for(let k=t;k<n;k++)v[keys[(k-t)%keys.length][1]]++;
 return v.map(x=>x/100);
}
function simples(rev,rbt,fs){
 if(!(rbt>0&&rbt<=3600000&&fs>=0&&rev>=0))return null;
 const factor=fs/rbt, annex=factor>=.28?'III':'V', i=limits.findIndex(x=>rbt<=x);
 const [nom,ded]=A[annex][i], eff=(nom*rbt-ded)/rbt, total=round(eff*rev);
 let rules=rates[annex][i].map(x=>x/100);
 if(annex==='III'&&i===4&&eff>.1492537&&eff*rules[5]>.05)
  rules=[.0602,.0526,.1928,.0418,.6526].map(y=>y*(eff-.05)/eff).concat(.05/eff);
 return {factor,annex,eff,total,parts:share(total,rules),i};
}
function presumed(rev,surg,prior=null,tema=false,months=3){
 const cons=round(rev-surg), base=round(surg*.08+cons*.32), csbase=round(surg*.12+cons*.32);
 const iss=round(rev*.02), pb=tema?round(rev-iss):rev, pis=round(pb*.0065), cof=round(pb*.03);
 const ir=round(base*.15), cs=round(csbase*.09), limit=20000*months;
 const add=Number.isFinite(prior)?round(.1*(Math.max(0,prior+base-limit)-Math.max(0,prior-limit))):0;
 return {base,csbase,ir,cs,iss,pis,cof,add,subtotal:round(ir+cs+iss+pis+cof),total:round(ir+cs+iss+pis+cof+add),prior,tema};
}
if(typeof module!=='undefined'&&module.exports){module.exports={simples,presumed};return;}
const $=id=>document.getElementById(id);
const text=(k,v)=>{if($(k))$(k).textContent=v;};
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const pct=new Intl.NumberFormat('pt-BR',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
const fmt=x=>Number.isFinite(x)?money.format(x):'—', pf=x=>Number.isFinite(x)?pct.format(x):'—';
const snapshot=Object.freeze({rev:48540,surg:47940,rb:412800,fs:64004.73});
function setRow(id,data){
 const body=$(id);
 body.replaceChildren(...data.map(x=>{const row=document.createElement('tr');for(const [i,value] of x.entries()){const td=document.createElement(i?'td':'th');if(!i)td.scope='row';td.textContent=value;row.append(td);}return row;}));
}
function update(){
 const {rev,surg,rb,fs}=snapshot, cons=round(rev-surg), prior=null, tema=false;
 const sn=simples(rev,rb,fs), lp=presumed(rev,surg);
 const val=sn?.total, eff=sn?.eff, factor=sn?.factor;
 const d=sn?round(val-lp.total):NaN, gain=sn&&val>0?d/val:NaN, er=lp.total/rev, fed=round(lp.ir+lp.cs+lp.add), pc=round(lp.pis+lp.cof), max=Math.max(val||0,lp.total,1);
 const all={monthlyValue:fmt(rev),surgeryValue:fmt(surg),consultValue:fmt(cons),rbtValue:fmt(rb),folhaValue:fmt(fs),annexContext:sn?'Anexo '+sn.annex+' · Fator R '+pf(factor):'Simples não calculado',fullTotal:fmt(val),hybridTotal:fmt(lp.total),fullRate:pf(eff),hybridRate:pf(er),fullDASshare:fmt(val),hybridBase:fmt(fed),hybridRegular:fmt(pc+lp.iss),mobileFull:fmt(val),mobileHybrid:fmt(lp.total),cbsApplied:pf(pc/rev),cbsAmount:fmt(pc)+' / mês',ibsApplied:pf(lp.iss/rev),ibsAmount:fmt(lp.iss)+' / mês',reductionValue:pf(factor),benefitProductHint:'PGDAS-D da WC · 07/2026',decisionTitle:!sn?'Comparação indisponível':d>=0?'Redução no Lucro Presumido':'Aumento no Lucro Presumido',decisionText:Number.isFinite(prior)?'Mesma receita · com base anterior informada':'Mesma receita · antes de eventual adicional de IRPJ',monthlyGap:sn?fmt(Math.abs(d))+' / mês · '+pf(Math.abs(gain)):'—',
 taxTableActivityRef:sn?'Anexo '+sn.annex:'Simples não calculado',taxTableMonthRef:fmt(rev),taxFullRate:pf(eff),taxFullAmount:fmt(val),taxHybridRate:pf(er),taxHybridAmount:fmt(lp.total),oppSurgery:fmt(surg),oppConsult:fmt(cons),oppFactor:pf(factor),oppAnnex:sn?'Anexo '+sn.annex:'—',planRevenue:fmt(rev),planRetail:fmt(val),planProduction:fmt(lp.total),memSurgery:fmt(surg),memConsult:fmt(cons),memFactor:'RBT12 '+fmt(rb)+' · folha '+fmt(fs)+' · fator '+pf(factor)+'.',memDelta:'PIS/Cofins: base '+(tema?'deduzida do ISS (Tema 118).':'bruta neste cenário.')+' Adicional de IRPJ '+(Number.isFinite(prior)?fmt(lp.add):'não confirmado no mês.')};
 for(const [k,v] of Object.entries(all))text(k,v);
 $('fullBar').style.setProperty('--bar-height',String((val||0)*260/max));$('hybridBar').style.setProperty('--bar-height',String(lp.total*260/max));
 const l=[lp.ir,lp.cs,lp.cof,lp.pis,null,lp.iss];const names=['IRPJ','CSLL','Cofins','PIS','Previdência Patronal (CPP)','ISS'];
 const rows=names.map((name,i)=>[name,pf(sn?.parts[i]/rev),fmt(sn?.parts[i]),pf(Number.isFinite(l[i])?l[i]/rev:NaN),fmt(l[i]),i===4?'CPP fora do Presumido; não incluída':i===5?'ISS próprio no Presumido':'DAS × apuração própria']);
 rows.push(['Adicional IRPJ','—','—',pf(Number.isFinite(prior)?lp.add/rev:NaN),fmt(Number.isFinite(prior)?lp.add:NaN),'Trimestral']);
 setRow('taxRows',rows);
 const qNoAdd=round(lp.subtotal*3), qAdd=round(Math.max(lp.base*3-60000,0)*.1), q=round(qNoAdd+qAdd);
 setRow('comparisonRows', [['Novembro · cenário mensal',val,lp.total],['Trimestre · projeção',sn?round(val*3):NaN,q],['Ano · projeção',sn?round(val*12):NaN,round(q*4)]].map(([name,a,b])=>[name,fmt(a),fmt(b),fmt(round(a-b)),pf(a>0?(a-b)/a:NaN)]));
 globalThis.TaxScenario={full:val||0,hybrid:lp.total,fullRate:eff||0,hybridRate:er,residualDas:fed,residualRate:fed/rev,cbsAmount:pc,cbsRate:pc/rev,ibsAmount:lp.iss,ibsRate:lp.iss/rev,hybridRegular:pc+lp.iss};
 window.dispatchEvent(new CustomEvent('tax:updated',{detail:globalThis.TaxScenario}));
}
for(const e of [$('productsToggle'),...document.querySelectorAll('[data-open-products]')])e.addEventListener('click',()=>$('productsDialog').showModal());
$('closeProducts').addEventListener('click',()=>$('productsDialog').close());
/* Original navigation follows. */

  const slideIds = ['empresa','tributacao','tributos','alternativas','oportunidades','atuacao','legislacao'];
  const slideNames = [
    '1. Empresa & Atividades',
    '2. Comparativo 3D',
    '3. Composição dos Tributos',
    '4. Impacto no Caixa',
    '5. Atividades e Bases',
    '6. Estrutura da Operação',
    '7. Legislação & Normas'
  ];
  let slideIndex = 0;

  function showSlide(id){
    const index = slideIds.indexOf(id);
    if (index < 0) return;
    slideIndex = index;
    slideIds.forEach((v, i) => {
      const el = $(v);
      if (el) el.hidden = (i !== index);
    });
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) pageTitle.hidden = (id !== 'tributacao');
    document.querySelectorAll('.section-nav a').forEach(a => {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    text('slideCount', (index + 1) + ' / ' + slideIds.length);
    text('slideTitle', slideNames[index]);
    $('prevSlide').disabled = (index === 0);
    $('nextSlide').disabled = (index === slideIds.length - 1);
    document.body.dataset.slide = id;
    if (window.location.hash !== '#' + id) {
      try { history.replaceState(null, '', '#' + id); } catch(e){}
    }
    window.dispatchEvent(new Event('resize'));
  }

  document.querySelectorAll('.section-nav a, .brand').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      showSlide(link.getAttribute('href').slice(1));
    });
  });

  $('prevSlide').addEventListener('click', () => showSlide(slideIds[Math.max(0, slideIndex - 1)]));
  $('nextSlide').addEventListener('click', () => showSlide(slideIds[Math.min(slideIds.length - 1, slideIndex + 1)]));

  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      $('nextSlide').click();
    }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      $('prevSlide').click();
    }
  });

  $('legalToggle').addEventListener('click', () => $('legalDialog').showModal());
  $('closeLegal').addEventListener('click', () => $('legalDialog').close());

const first=location.hash.slice(1); showSlide(slideIds.includes(first)?first:'empresa'); window.addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(slideIds.includes(k))showSlide(k);}); update();
})();
