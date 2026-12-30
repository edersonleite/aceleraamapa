// Lê turmas e diários no SUAP. Só faz leituras (GET) e roda na página do SUAP, com o login de quem clicou.
async function coletarSUAP(ids){
  if(location.origin!=='https://suap.ifap.edu.br'){alert('Abra o SUAP, entre com seu login e clique de novo.');return}
  if(window.__coletando)return;window.__coletando=true;
  const cx=document.createElement('div');cx.style.cssText='position:fixed;z-index:99999;right:16px;bottom:16px;max-width:360px;background:#fff;color:#191919;border:3px solid #15803d;border-radius:10px;padding:14px 18px;font:15px sans-serif;box-shadow:0 4px 20px #0004';document.body.append(cx);const diz=t=>cx.textContent=t;
  const T=e=>e.textContent.trim().replace(/\s+/g,' ');
  const G=async u=>{const r=await fetch(u,{credentials:'same-origin'});if(!r.ok)throw Error('O SUAP respondeu '+r.status+' em '+u);if(/\/login/.test(r.url))throw Error('Entre no SUAP e clique de novo.');return new DOMParser().parseFromString(await r.text(),'text/html')};
  try{
    const out={versao:1,em:new Date().toISOString(),turmas:[],diarios:[]},fila=[];
    for(const [n,id] of ids.entries()){diz('Lendo turma '+(n+1)+' de '+ids.length+'...');
      const [a,b]=await Promise.all([G('/edu/turma/'+id+'/'),G('/edu/turma/'+id+'/?tab=dados_alunos')]);
      const campo=k=>{for(const c of a.querySelectorAll('td,th,dt'))if(T(c).replace(/:$/,'')===k)return c.nextElementSibling?T(c.nextElementSibling):'';return ''};
      const t={id,periodo:campo('Ano/Período Letivo'),turno:campo('Turno'),curso:campo('Curso'),matriz:campo('Matriz'),alunos:[]};
      if(!/^\d{4}\/\d$/.test(t.periodo))throw Error('Não encontrei o período letivo da turma '+id);
      for(const tb of b.querySelectorAll('table')){const h=tb.rows[0]?[...tb.rows[0].cells].map(T):[],s=h.indexOf('Situação no Período');if(s<0)continue;for(const r of tb.rows){const m=T(r).match(/^\d+\s+(.+?) \((\d{8,})\)/);if(m)t.alunos.push([m[2],m[1],T(r.cells[s])])}}
      for(const tb of a.querySelectorAll('table')){const h=tb.rows[0]?[...tb.rows[0].cells].map(T):[],ch=h.findIndex(x=>x.startsWith('Carga Horária Ministrada')),co=h.indexOf('Componente'),pr=h.indexOf('Professores');if(ch<0)continue;
        for(const r of tb.rows){const l=r.querySelector('a[href^="/edu/diario/"]');if(!l)continue;const d={id:+l.getAttribute('href').match(/\d+/)[0],turma:id,componente:T(r.cells[co]),ch:parseInt(T(r.cells[ch]))||0,profs:[...r.cells[pr].querySelectorAll('a')].map(x=>T(x).replace(/\s*,\s*$/,'')).filter(Boolean)};
          if(!d.profs.length)d.profs=T(r.cells[pr]).split(/\s*,\s*/).filter(Boolean);out.diarios.push(d);if(d.ch>=100)fila.push(d)}}
      out.turmas.push(t)}
    let feitos=0;const total=fila.length;
    const ler=async d=>{const pg=await G('/edu/diario/'+d.id+'/?tab=notas_faltas'),t=pg.querySelector('#table_notas');if(!t)throw Error('Não encontrei as notas do diário '+d.id);
      d.notas={};d.aulas=[];d.faltas={};d.total={};
      const h=[...t.rows[0].cells].map(T),i1=h.indexOf('Etapa 1'),i2=h.indexOf('Etapa 2'),im=h.indexOf('MFD'),is=h.indexOf('Situação Diário');if(im<0||is<0)throw Error('A tabela de notas do diário '+d.id+' mudou de formato');
      const nota=c=>{if(!c)return null;const v=T(c).replace(/^.*(Média da etapa|Média Final|Média)\s*/,'').replace(',','.');return /^\d+(\.\d+)?$/.test(v)?+v:null};
      for(const r of [...t.rows].slice(1)){const m=T(r.cells[0]).match(/- (.+?) \((\d{8,})\)/);if(m)d.notas[m[2]]=[nota(r.cells[i1]),nota(r.cells[i2]),nota(r.cells[im]),T(r.cells[is]),m[1]]}
      const et=[...new Set([...pg.querySelectorAll('a[href*="/edu/registrar_chamada/"]')].map(a=>a.getAttribute('href').match(/registrar_chamada\/\d+\/(\d+)/)?.[1]))].filter(e=>e&&e!=='5');
      for(const e of et){const q=(await G('/edu/registrar_chamada/'+d.id+'/'+e+'/')).querySelector('#table_faltas');if(!q)continue;const hh=[...q.rows[0].cells].map(T).slice(1,-1),of=d.aulas.length;
        for(const x of hh){const m=x.match(/^(\d\d)\/(\d\d)\/(\d{4}).*?(\d+) aula/);if(!m)throw Error('Data de aula não reconhecida no diário '+d.id);d.aulas.push([m[3]+'-'+m[2]+'-'+m[1],+m[4]])}
        for(const r of [...q.rows].slice(1)){const m=T(r.cells[0]).match(/\((\d{8,})\)/);if(!m)continue;const f=d.faltas[m[1]]=d.faltas[m[1]]||[];[...r.cells].slice(1,1+hh.length).forEach((x,i)=>{const n=x.querySelector('input:not([type=hidden]),select'),v=n?n.value:T(x);f[of+i]=[parseInt(v)||0,/justif/.test(T(x))?1:0]});d.total[m[1]]=parseInt(T(r.cells[r.cells.length-1]))||0}}
      diz('Lendo diários: '+(++feitos)+' de '+total+'. Deixe esta aba aberta.')};
    diz('Lendo diários: 0 de '+total+'. Deixe esta aba aberta.');
    const f=[...fila];await Promise.all([0,1].map(async()=>{while(f.length)await ler(f.shift())}));
    window.__coleta=out;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='coleta-suap-'+out.em.slice(0,10)+'.json';a.click();diz('Pronto. Arquivo baixado: '+a.download+'. Volte ao painel e escolha esse arquivo.');return out;
  }catch(e){diz('Não terminou: '+e.message)}finally{window.__coletando=false}
}
const CURTO={'TSUB.1119':'Governança','TSUB.1120':'Hospitalidade','TSUB.1121':'Informática','TSUB.1122':'Empreendedorismo','TSUB.1123':'Francês','TSUB.1124':'Front Office','TSUB.1125':'Libras','TSUB.1126':'Legislação','TSUB.1127':'Operações A&B','TSUB.1128':'Inglês','TSUB.1129':'Projeto Integrador',
'TSUB.1130':'Introdução','TSUB.1131':'Bioquímica','TSUB.1132':'Conservação','TSUB.1133':'Segurança dos Alimentos','TSUB.1134':'Boas Práticas','TSUB.1136':'Técnicas I','TSUB.1137':'Controle da Qualidade','TSUB.1138':'Análise Sensorial','TSUB.1139':'Massas e Biscoitos','TSUB.1141':'Informática','TSUB.1142':'Matemática','TSUB.1143':'Segurança no Trabalho','TSUB.1144':'Português','TSUB.1145':'Técnicas II'};
// Transforma a coleta nos dados do painel. mapa = {id da turma no SUAP: número da turma}
function converter(c,mapa){
  if(c?.versao!==1||!c.turmas?.length||!c.diarios)throw Error('Este arquivo não é uma coleta do SUAP.');
  const comp=x=>{const m=x.match(/^(\S+) - (.+?)(?: - (?:Médio|Fundamental|Graduação))? \[(\d+) h/);if(!m)throw Error('Disciplina não reconhecida: '+x);return m};
  const ts=[...c.turmas].sort((a,b)=>a.periodo.localeCompare(b.periodo)||a.id-b.id),pt=Object.fromEntries(ts.map(t=>[t.id,t.periodo])),falta=ts.filter(t=>!mapa[t.id]);
  if(falta.length)throw Error('Turma fora da lista: '+falta.map(t=>t.id).join(', '));
  const ok=c.diarios.filter(d=>d.ch>=100);if(!ok.length)throw Error('Nenhum diário com 100% da carga horária.');
  // A turma do aluno é a dos diários em que ele aparece mais cedo.
  const al={},ord=[...ok].sort((a,b)=>pt[a.turma].localeCompare(pt[b.turma])||a.id-b.id);
  for(const d of ord)for(const m in d.notas)al[m]=al[m]||{m,n:d.notas[m][4],t:String(mapa[d.turma]),d:{},st:[]};
  for(const t of ts)for(const [m,n,s] of t.alunos){al[m]=al[m]||{m,n,t:String(mapa[t.id]),d:{},st:[]};al[m].st.push([t.periodo,s])}
  const atual=ts.at(-1).periodo;
  const sit=x=>/^Aprov/.test(x)?'A':/Falta/i.test(x)?'F':/^Reprov/.test(x)?'N':/Cancel|Tranc|Transf|Evas/.test(x)?'C':/Prova Final|Cursando|Pendente/i.test(x)?'P':null;
  const W={},DI=[];
  for(const d of ok){const m=comp(d.componente),t=String(mapa[d.turma]),aulas=d.aulas.reduce((a,x)=>a+x[1],0);DI.push([d.id,CURTO[m[1]]||m[2],aulas,t,d.profs,m[1],m[2],+m[3],pt[d.turma]]);
    for(const a in d.notas){const v=d.notas[a],s=sit(v[3]);if(!s)throw Error('Situação não reconhecida no diário '+d.id+': '+v[3]);let j=0;(d.faltas[a]||[]).forEach((f,i)=>{if(!f)return;if(f[1])j+=f[0];if(s!=='C'){const k=new Date(d.aulas[i][0]+'T00:00:00Z');k.setUTCDate(k.getUTCDate()-(k.getUTCDay()+6)%7);const w=k.toISOString().slice(0,10),o=(W[t]=W[t]||{})[w]=W[t][w]||[0,0];o[0]+=d.aulas[i][1];o[1]+=f[0]}});al[a].d[d.id]=[v[0],v[1],v[2],d.total[a]||0,s,j]}}
  DI.sort((a,b)=>a[3]-b[3]||a[8].localeCompare(b[8])||a[5].localeCompare(b[5]));
  // Quem só cursa disciplinas em andamento ainda não tem resultado e fica fora dos números.
  const sem=Object.values(al).filter(a=>!Object.keys(a.d).length).length;
  const S=Object.values(al).filter(a=>Object.keys(a.d).length).map(({st,...a})=>({...a,s:st.some(x=>/Evas/.test(x[1]))?'E':st.some(x=>/Cancel|Tranc|Transf/.test(x[1]))?'C':'P',q:+st.some(x=>x[0]===atual&&/^Matric/.test(x[1]))}));
  const reg={};for(const t of ts)(reg[mapa[t.id]]=reg[mapa[t.id]]||[]).push(t.id);for(const n in reg)W[n]=W[n]||{};
  const cu=(ts[0].curso.match(/(?:Curso )?(Técnico .+?)(?: \(|$)/)||[])[1]||ts[0].curso;
  return{S,DI,W,META:{sem,curso:cu.replace(' de Nível Médio','').replace(/ (?:na|-) Forma (\w+)/,(m,a)=>', '+a.toLowerCase()),turno:ts[0].turno,matriz:ts[0].matriz.split(' - ')[0],atual,registros:reg,data:new Date(c.em).toLocaleDateString('pt-BR',{timeZone:'America/Belem'}),fora:[...new Set(c.diarios.filter(d=>d.ch<100).map(d=>{const m=comp(d.componente);return CURTO[m[1]]||m[2]}))]}};
}
