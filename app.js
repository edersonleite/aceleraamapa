const mostra=(i,v)=>$(i).hidden=!v,CURSO='hospedagem';let sb,papel=null,eu='',mapa={},pronto=null;
const diz=(i,t,er)=>{$(i).textContent=t;$(i).classList.toggle('er',!!er)};
const hora=x=>x?new Date(x).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'nunca';
async function rpc(f,a){const{data,error}=await sb.rpc(f,a);if(error)throw Error(error.message);return data}
async function tab_(q){const{data,error}=await q;if(error)throw Error(error.message);return data}
function telaLogin(m,er){for(const i of['topo','painel','vazio','adm'])mostra(i,0);mostra('login',1);mostra('f1',1);mostra('f2',0);papel=null;S=[];DI=[];W={};diz('msg',m||'',er);
  for(const i of['k','eva','efi','rep','sem','res','tb','th','t2','t3','docs','hs','fixo','tt','ta','tlg','prev'])$(i).replaceChildren();$('co').value=''}
$('f1').onsubmit=async e=>{e.preventDefault();const em=$('em').value.trim().toLowerCase();$('b1').disabled=true;diz('msg','Enviando código...');
  const{error}=await sb.auth.signInWithOtp({email:em,options:{shouldCreateUser:true}});$('b1').disabled=false;
  if(error){const c=error.code||'',m=error.message||'';diz('msg',/rate/.test(c)||error.status===429?'Muitos pedidos de código. Espere um minuto e tente de novo.':/Database error|nao autorizado/i.test(m)?'Este e-mail não tem acesso. Use seu e-mail @ifap.edu.br ou peça liberação ao administrador.':'Não foi possível enviar o código. Tente de novo em alguns minutos.',1);console.warn(c||m);return}
  eu=em;diz('msg','');$('para').textContent='Enviamos um código para '+em+'. Confira também a caixa de spam.';mostra('f1',0);mostra('f2',1);$('co').focus()};
$('f2').onsubmit=async e=>{e.preventDefault();$('b2').disabled=true;diz('msg','Conferindo...');const{error}=await sb.auth.verifyOtp({email:eu,token:$('co').value.trim(),type:'email'});$('b2').disabled=false;if(error)return diz('msg','Código incorreto ou vencido. Confira ou peça um novo.',1);await abrir()};
$('volta').onclick=()=>telaLogin();
$('sair').onclick=async()=>{await sb.auth.signOut();telaLogin('Você saiu.')};
async function abrir(){
  try{const{data}=await sb.auth.getUser();if(!data?.user)return telaLogin();eu=data.user.email;papel=await rpc('entrar');
    if(!papel){await sb.auth.signOut();return telaLogin('Este acesso está bloqueado ou não foi autorizado. Fale com o administrador.',1)}
    mostra('login',0);mostra('topo',1);$('quem').textContent=eu+(papel==='admin'?' (administrador)':'');mostra('ir',papel==='admin');aoVer=papel==='totais'?()=>{}:m=>{rpc('registrar_historico',{aluno:String(m)}).catch(()=>{})};
    await verPainel()}
  catch(e){console.warn(e);telaLogin('Não foi possível abrir o painel. Tente de novo.',1)}}
async function verPainel(){mostra('adm',0);$('ir').textContent='Administração';const tudo=papel!=='totais';
  const r=(await tab_(sb.from(tudo?'painel_completo':'painel_totais').select('dados,atualizado_em').eq('curso',CURSO)))[0];
  mostra('painel',!!r);mostra('vazio',!r);if(!r){$('vaziotx').textContent=papel==='admin'?'Abra Administração e atualize os dados pelo SUAP.':'O administrador ainda não carregou os dados.';return}
  mostra('vivo',tudo);mostra('fixo',!tudo);if(tudo)carregar(r.dados);else fixo(r.dados);const M=r.dados.META;$('tit').textContent=M.curso;$('det').textContent=M.turno+'. Dados do SUAP em '+M.data+(tudo?'.':', sem identificação de alunos.');$('rod').textContent='Acelera Amapá, IFAP. Dados do SUAP em '+M.data+'.'}
function fixo(o){let t='todas',v=0;const NV=['Visão geral','Por disciplina','Por professor'],ks=Object.keys(o.vis),F=$('fixo');
  const des=()=>{const r=o.vis[t],sg=E('div',null,'seg'),tb=E('div',null,'tabs'),c=E('div');ks.forEach(k=>{const b=E('button',k==='todas'?(ks.length===3?'As duas turmas':'Todas as turmas'):'Turma '+k);b.setAttribute('aria-pressed',k===t);b.onclick=()=>{t=k;des()};sg.append(b)});NV.forEach((n,i)=>{const b=E('button',n);b.setAttribute('aria-selected',i===v);b.onclick=()=>{v=i;des()};tb.append(b)});
    if(v===0){c.innerHTML='<div class="k"></div><div></div>';c.children[0].innerHTML=r.k;c.children[1].innerHTML=r.v0}else{const s=E('section',null,'card'),w=E('div',null,'tw'),q=E('table');q.innerHTML=v===1?r.t2:r.t3;w.append(q);s.append(E('h2',NV[v]),w);c.append(s)}
    F.replaceChildren(sg,E('p',new DOMParser().parseFromString(r.tx,'text/html').body.textContent,'sub'),tb,c)};des()}
$('ir').onclick=()=>$('adm').hidden?verAdm().catch(e=>alert(e.message)):verPainel();
const linha=(T,cs,th)=>{const r=E('tr');cs.forEach(c=>{const d=E(th?'th':'td');d.append(c);r.append(d)});T.append(r)};
async function verAdm(){mostra('painel',0);mostra('vazio',0);mostra('adm',1);$('ir').textContent='Ver painel';$('prev').replaceChildren();$('arq').value='';pronto=null;diz('msga','');
  const u=(await tab_(sb.from('painel_completo').select('atualizado_em,por').eq('curso',CURSO)))[0];$('ult').textContent=u?'Última atualização: '+hora(u.atualizado_em)+', por '+u.por+'.':'Os dados ainda não foram carregados.';
  await Promise.all([verTurmas(),verAcessos(),verLog()])}
async function verTurmas(){const L=await tab_(sb.from('turmas').select('*').order('turma').order('id_suap'));mapa=Object.fromEntries(L.map(t=>[t.id_suap,t.turma]));const T=$('tt');T.replaceChildren();linha(T,['Registro no SUAP','Turma',''],1);
  L.forEach(t=>{const a=E('a',String(t.id_suap));a.href='https://suap.ifap.edu.br/edu/turma/'+t.id_suap+'/';a.target='_blank';a.rel='noopener noreferrer';const b=E('button','Remover','btn b2');b.onclick=async()=>{b.disabled=true;await rpc('salvar_turma',{i:t.id_suap,t:t.turma,remover:true});verTurmas()};linha(T,[a,'Turma '+t.turma,b])});
  $('fav').href='javascript:'+encodeURIComponent('('+coletarSUAP+')('+JSON.stringify(L.map(t=>t.id_suap))+');void 0')}
$('fav').onclick=e=>{e.preventDefault();diz('msga','Arraste este botão para a barra de favoritos. Ele funciona dentro do SUAP.')};
$('ft').onsubmit=async e=>{e.preventDefault();const m=$('tl').value.match(/(?:turma\/)?(\d+)\/?\s*$/);if(!m)return diz('msga','Não reconheci esse link de turma.',1);await rpc('salvar_turma',{i:+m[1],t:+$('tn').value,remover:false});$('tl').value='';diz('msga','Turma incluída. Arraste o botão Coletar SUAP de novo para a barra de favoritos.');verTurmas()};
$('arq').onchange=async()=>{pronto=null;$('prev').replaceChildren();const f=$('arq').files[0];if(!f)return;try{const d=converter(JSON.parse(await f.text()),mapa);carregar(d);pronto={d,t:retrato()};
    const p=E('p',d.S.length+' alunos, '+d.DI.length+' diários com 100% da carga horária, dados de '+d.META.data+'.'),b=E('button','Salvar no painel','btn');b.onclick=async()=>{b.disabled=true;try{await rpc('salvar_painel',{c:CURSO,completo:pronto.d,totais:pronto.t});diz('msga','Dados atualizados. Apague o arquivo baixado, porque ele tem dados de alunos.');$('prev').replaceChildren();verLog()}catch(e){b.disabled=false;diz('msga','Não foi possível salvar: '+e.message,1)}};$('prev').append(p,b);diz('msga','Confira os números antes de salvar.')}
  catch(e){diz('msga',e instanceof SyntaxError?'Este arquivo não é uma coleta do SUAP.':e.message,1)}};
const NP={totais:'Só totais',completo:'Tudo, com nomes',admin:'Administrador'};let LA=[],LL=[];
const passa=(e,f)=>!f||e.endsWith(f);
async function verAcessos(){LA=await tab_(sb.from('acessos').select('*').order('email'));desAcessos()}
function desAcessos(){const T=$('ta'),f=$('af').value;T.replaceChildren();linha(T,['E-mail','Pode ver','Situação','Último acesso',''],1);
  LA.filter(a=>f==='!'?a.bloqueado:passa(a.email,f)).forEach(a=>{const st=E('span',a.bloqueado?'Bloqueado':'Liberado','tag'+(a.bloqueado?' no':''));if(a.email===eu.toLowerCase())return linha(T,[a.email+' (você)',NP[a.papel],st,hora(a.ultimo_acesso),'']);
    const s=E('select');s.setAttribute('aria-label','Permissão de '+a.email);for(const k in NP){const o=E('option',NP[k]);o.value=k;o.selected=k===a.papel;s.append(o)}const b=E('button',a.bloqueado?'Desbloquear':'Bloquear','btn b2');
    const g=async(p,q)=>{b.disabled=s.disabled=true;try{await rpc('salvar_acesso',{e:a.email,p,b:q});diz('msgb','Acesso de '+a.email+' atualizado.')}catch(e){diz('msgb',e.message,1)}verAcessos();verLog()};s.onchange=()=>g(s.value,a.bloqueado);b.onclick=()=>g(a.papel,!a.bloqueado);linha(T,[a.email,s,st,hora(a.ultimo_acesso),b])})}
$('af').onchange=desAcessos;
$('fa').onsubmit=async e=>{e.preventDefault();try{await rpc('salvar_acesso',{e:$('ae').value,p:$('ap').value,b:false});diz('msgb','Acesso incluído.');$('ae').value='';verAcessos();verLog()}catch(x){diz('msgb',x.message,1)}};
async function verLog(){LL=await tab_(sb.from('registros').select('*').order('em',{ascending:false}).limit(500));desLog()}
function desLog(){const T=$('tlg');T.replaceChildren();linha(T,['Quando','E-mail','O que fez','Detalhe'],1);LL.filter(l=>passa(l.email,$('lf').value)).forEach(l=>linha(T,[hora(l.em),l.email,l.evento,l.detalhe||'']))}
$('lf').onchange=desLog;
if(!CONFIG.url){telaLogin('O painel ainda está sendo configurado.');$('b1').disabled=true}else{sb=supabase.createClient(CONFIG.url,CONFIG.chave);abrir()}
