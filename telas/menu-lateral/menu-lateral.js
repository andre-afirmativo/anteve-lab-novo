/* ANTEVE LAB — subtelas do Menu lateral. Reprodução demonstrativa do V2, sem APIs. */
(function(){
'use strict';
const K={profile:'anteve-lab-demo-profile-v1',appearance:'anteve-lab-demo-appearance-v1',notifications:'anteve-lab-demo-notifications-v1',privacy:'anteve-lab-demo-privacy-v1',locks:'anteve-lab-demo-locks-v1',devices:'anteve-lab-demo-devices-v1'};
const P={firstName:'Usuário',lastName:'Lab',birthday:'',photo:''},A={theme:'original',accent:'default',icons:'standard',indicators:'standard',summary:'day',customIcons:true,motion:true},N=[true,true,true,true,true,false],V={discreet:false,startup:'remember'},L={app:false,account:false,appBiometric:false,accountBiometric:false};
const D=[{id:'browser-demo',name:'Este navegador',platform:'Web',current:true,last:'Conectado agora'},{id:'android-demo',name:'Celular de demonstração',platform:'Android',current:false,last:'Hoje, 09:42'},{id:'tablet-demo',name:'Tablet de demonstração',platform:'Tablet',current:false,last:'Ontem, 18:20'}];
const NI=[['Compromissos dos próximos 3 dias','Saídas e gastos diários com vencimento próximo.'],['Saldo negativo','Avisa quando o saldo atual ou previsto ficar negativo.'],['Faturas de cartão','Faturas com vencimento nos próximos 3 dias.'],['Diários perto do limite','Avisa a partir de 80% ou quando ultrapassar o limite.'],['Contador no sininho','Mostra a quantidade de alertas não lidos no topo.'],['Avisos na barra do aparelho','Preferência demonstrativa. Não solicita permissão do Android.']];
const FAQ=[
['Primeiros passos',[
['Como funciona o ANTEVÊ?','Registre Entradas, Saídas, Diários, Economias e Cartão para acompanhar seu mês, consultar saldos e enxergar os próximos períodos.'],
['Como adicionar um lançamento?','Toque no + na barra inferior, escolha o tipo, informe descrição, valor e data e salve.'],
['Qual tipo de movimentação usar?','Entrada é dinheiro recebido; Saída é uma despesa; Diários são gastos do dia a dia; Economias são reservas; Cartão reúne compras na fatura.'],
['Como mudar tema e aparência?','Abra Menu → Aparência. No laboratório, as escolhas são guardadas localmente como demonstração.']]],
['Lançamentos, Diários e Economias',[
['Como funcionam os saldos?','Cada dia parte do saldo anterior, soma Entradas e desconta Saídas, Diários, Economias e faturas de Cartão no vencimento.'],
['Como funciona o limite disponível por dia em Diários?','O app subtrai o que já foi gasto do limite planejado e divide o restante pelos dias disponíveis.'],
['Como funcionam Economias e Contas?','Guardar em Economias reserva o dinheiro e reduz o saldo livre. Retirar devolve o valor ao saldo livre.'],
['Como funcionam lançamentos recorrentes?','Ao editar ou excluir uma movimentação repetida, escolha o alcance da alteração para a série.']]],
['Cartões, Lixeira e Privacidade',[
['Quando a compra no cartão desconta do saldo?','A compra aparece no dia em que foi feita e reduz o saldo livre no vencimento da fatura.'],
['Como funciona a Lixeira?','Registros excluídos podem ser restaurados ou removidos definitivamente.'],
['Como funciona o Modo Discreto?','No app completo, o modo discreto oculta valores financeiros na tela sem afetar os cálculos.'],
['Como ativar PIN e biometria?','Abra Menu → Bloqueio. No laboratório, os controles são apenas demonstrativos.']]],
['Sincronização e Cópias de segurança',[
['Qual a diferença entre sincronização e cópia de segurança?','A sincronização mantém dados atualizados entre aparelhos. A cópia de segurança gera um arquivo para guardar onde preferir.'],
['Como salvar ou restaurar uma cópia?','Abra Menu → Cópias de segurança. Você pode baixar ou importar um arquivo local de demonstração.'],
['Como usar o ANTEVÊ Inteligente?','Toque no ícone de brilho no topo para conhecer a área de registro e consulta inteligente.']]]
];
function read(k,d){try{const x=localStorage.getItem(k);return x?JSON.parse(x):JSON.parse(JSON.stringify(d));}catch(_){return JSON.parse(JSON.stringify(d));}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(_){return false;}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function profile(){const p=Object.assign({},P,read(K.profile,P));if(!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(p.photo||''))p.photo='';return p;}
function today(){const d=new Date();return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function mask(v){const s=String(v||'').replace(/\D/g,'').slice(0,4);return s.length>2?s.slice(0,2)+'/'+s.slice(2):s;}
function validBirthday(v){const m=/^(\d{2})\/(\d{2})$/.exec(String(v||'').trim());if(!m)return false;const d=+m[1],mo=+m[2],max=[0,31,29,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&d>=1&&d<=max[mo];}
function isBirthday(v){const p=today().split('-');return validBirthday(v)&&v===p[2]+'/'+p[1];}
function userIcon(){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';}
let view=null,active='',notice='';
function head(t,s){return'<header class="ml__page-head"><h1>'+t+'</h1>'+(s?'<p>'+s+'</p>':'')+'</header>';}
function section(t,b){return'<section class="ml__section"><h2>'+t+'</h2>'+b+'</section>';}
function note(){return notice?'<p class="ml__notice" role="status">'+esc(notice)+'</p>':'';}
function toggle(id,title,desc,checked){return'<label class="ml__switch"><span><strong>'+title+'</strong><small>'+desc+'</small></span><input type="checkbox" data-ml-toggle="'+id+'"'+(checked?' checked':'')+'></label>';}
function choices(group,items,selected){return'<div class="ml__options" role="group" aria-label="'+group+'">'+items.map(x=>'<button type="button" data-ml-choice="'+group+'" data-ml-value="'+x[0]+'" aria-pressed="'+(x[0]===selected)+'">'+x[1]+'</button>').join('')+'</div>';}
function profilePage(){
const p=profile(),name=(p.firstName+' '+p.lastName).trim(),avatar=p.photo?'<img src="'+esc(p.photo)+'" alt="Foto de perfil">':userIcon();
const birthday=isBirthday(p.birthday)?'<div class="ml__birthday" role="status"><span aria-hidden="true">🎉 🎈 ✨ 🎈 🎉</span><strong>Feliz aniversário, '+esc(p.firstName.split(/\s+/)[0]||'Usuário')+'!</strong><small>Que seu novo ciclo seja especial.</small><span aria-hidden="true">🎊 🎈 🎊</span></div>':'';
return head('Perfil','Seus dados de demonstração neste aparelho.')+'<div class="ml__profile-hero"><button type="button" class="ml__avatar" data-ml-action="photo">'+avatar+'<span>Alterar foto</span></button><div><strong>'+esc(name)+'</strong><small>Perfil local · sem conta conectada</small></div></div>'+birthday+
section('Dados do perfil','<form class="ml__form" data-ml-form="profile"><label>Nome<input name="firstName" type="text" maxlength="40" value="'+esc(p.firstName)+'" required></label><label>Sobrenome<input name="lastName" type="text" maxlength="40" value="'+esc(p.lastName)+'" required></label><label>Aniversário (opcional)<input name="birthday" type="text" inputmode="numeric" maxlength="5" placeholder="DD/MM" value="'+esc(p.birthday)+'"></label><p class="ml__hint">Informe apenas o dia e o mês. Exemplo: 08/12.</p><input type="file" accept="image/png,image/jpeg,image/webp" data-ml-photo-file hidden><button type="submit" class="ml__primary">Salvar perfil</button></form>')+note();
}
function appearancePage(){
const a=Object.assign({},A,read(K.appearance,A));
return head('Aparência','Preferências visuais reproduzidas do V2 em modo demonstrativo.')+
section('Tema','<p class="ml__help">As escolhas são registradas localmente; a paleta geral do laboratório permanece neutra.</p>'+choices('theme',[['original','Original'],['dark','Escuro'],['light','Claro'],['system','Sistema']],a.theme))+
section('Cor de destaque',choices('accent',[['default','Padrão'],['blue','Azul'],['green','Verde'],['purple','Roxo']],a.accent))+
section('Estilo dos ícones',choices('icons',[['standard','Padrão'],['outline','Contorno'],['bold','Marcado']],a.icons))+
section('Indicadores',choices('indicators',[['compact','Compacto'],['standard','Padrão'],['comfortable','Amplo']],a.indicators))+
section('Resumo no Meu Mês',choices('summary',[['day','Dia'],['week','Semana'],['month','Mês']],a.summary))+
section('Prévia','<div class="ml__preview"><span>Saldo</span><strong>R$ 1.250,00</strong><span>Diários</span><strong>R$ 85,00</strong><span>Economia</span><strong>R$ 400,00</strong></div>')+
section('Elementos visuais',toggle('customIcons','Ícones nos lançamentos','Exibir símbolos ao lado das descrições.',a.customIcons)+toggle('motion','Animações','Transições suaves nos números, gráficos e menus.',a.motion))+
'<button type="button" class="ml__secondary" data-ml-action="appearance-reset">Restaurar padrão visual</button>'+note();
}
function notificationsPage(){const v=read(K.notifications,N);return head('Notificações','Escolha quais avisos demonstrativos deseja manter ativos.')+
section('Avisos no aplicativo',NI.slice(0,5).map((x,i)=>toggle('notice-'+i,x[0],x[1],!!v[i])).join(''))+
section('Notificações do aparelho',toggle('notice-5',NI[5][0],NI[5][1],!!v[5])+'<p class="ml__help">No V2, o Android pode solicitar permissão nativa. Aqui não há pedido de permissão nem envio de notificações.</p>')+note();}
function privacyPage(){const p=Object.assign({},V,read(K.privacy,V));return head('Privacidade','Preferências locais de apresentação e privacidade.')+
section('Valores financeiros',toggle('discreet','Modo discreto','Preferência demonstrativa para ocultar valores na interface.',p.discreet))+
section('Ao abrir o aplicativo','<p class="ml__help">Defina como os valores devem ser apresentados ao iniciar.</p>'+choices('startup',[['remember','Lembrar última escolha'],['hide','Sempre ocultar'],['show','Sempre exibir']],p.startup))+
'<p class="ml__demo-warning">Configurações locais de demonstração. Não alteram permissões ou proteção real do aparelho.</p>'+note();}
function locksPage(){
const l=Object.assign({},L,read(K.locks,L));
const app=l.app?'<button type="button" class="ml__text-action" data-ml-action="lock-app-change">Alterar PIN do app</button><button type="button" class="ml__text-action" data-ml-action="lock-app-now">Bloquear agora (simulação)</button>':'<button type="button" class="ml__text-action" data-ml-action="lock-app-create">Configurar PIN do app</button>';
const account=l.account?'<button type="button" class="ml__text-action" data-ml-action="lock-account-change">Alterar PIN da carteira</button>':'<button type="button" class="ml__text-action" data-ml-action="lock-account-create">Configurar PIN da carteira</button>';
return head('Bloqueio','Controles demonstrativos de PIN e biometria.')+
section('Bloqueio do app',toggle('lock-app','Bloqueio do app',l.app?'Ativado nesta demonstração.':'Desativado.',l.app)+app+toggle('bio-app','Biometria do app','Simulação local, sem acesso ao sensor biométrico.',l.appBiometric))+
section('Bloqueio da carteira',toggle('lock-account','Bloqueio da carteira',l.account?'Ativado nesta demonstração.':'Desativado.',l.account)+account+toggle('bio-account','Biometria da carteira','Simulação local, sem acesso ao sensor biométrico.',l.accountBiometric))+
'<p class="ml__demo-warning">Esta tela é apenas uma reprodução visual. Nenhum PIN ou dado biométrico é armazenado ou usado para proteger o laboratório.</p>'+
'<form class="ml__form ml__pin-form" data-ml-form="pin" hidden><strong data-ml-pin-title>Configurar PIN</strong><label>Novo PIN (4 dígitos)<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label><label>Confirmar PIN<input name="confirm" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label><div class="ml__form-actions"><button type="button" class="ml__secondary" data-ml-action="pin-cancel">Cancelar</button><button type="submit" class="ml__primary">Confirmar</button></div></form>'+note();
}
function devicesPage(){
const list=read(K.devices,D);
function row(d){return'<article class="ml__device"><div><strong>'+esc(d.name)+'</strong><small>'+esc(d.platform)+' · '+esc(d.last||'Sem registro')+'</small></div>'+(d.current?'<span class="ml__device-current">Atual</span>':'')+'<button type="button" class="ml__text-action" data-ml-action="device-rename" data-ml-id="'+esc(d.id)+'">Renomear</button>'+(d.current?'':'<button type="button" class="ml__text-action" data-ml-action="device-remove" data-ml-id="'+esc(d.id)+'">Desconectar</button>')+'</article>';}
return head('Meus aparelhos','Aparelhos fictícios usados apenas para demonstrar a organização do V2.')+
section('Este aparelho',list.filter(d=>d.current).map(row).join('')||'<p class="ml__help">Nenhum aparelho atual registrado.</p>')+
section('Outros aparelhos',list.filter(d=>!d.current).map(row).join('')||'<p class="ml__help">Não há outros aparelhos fictícios conectados.</p>')+
'<button type="button" class="ml__secondary" data-ml-action="devices-reset">Restaurar aparelhos de demonstração</button>'+note();
}
function backupPage(){return head('Cópias de segurança','Exportação e restauração locais dos dados fictícios do laboratório.')+
section('Cópia de segurança','<div class="ml__actions"><button type="button" class="ml__primary" data-ml-action="backup-download">Baixar cópia de segurança</button><button type="button" class="ml__secondary" data-ml-action="backup-share">Compartilhar cópia de segurança</button></div><p class="ml__help">O arquivo contém somente dados fictícios e preferências demonstrativas. Não inclui os dados do perfil.</p>')+
section('Restaurar cópia','<button type="button" class="ml__secondary" data-ml-action="backup-import-open">Importar arquivo JSON</button><input type="file" accept=".json,application/json" data-ml-backup-file hidden><p class="ml__help">A restauração atua apenas nesta sessão. Não há sincronização com nuvem.</p>')+
section('Última operação','<p class="ml__backup-status" data-ml-backup-status>Nenhuma cópia foi gerada nesta sessão.</p>')+note();}
function norm(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');}
function faqResults(query){
const terms=norm(query).split(/\s+/).filter(Boolean),groups=FAQ.map(g=>[g[0],g[1].filter(x=>{const all=norm(g[0]+' '+x[0]+' '+x[1]);return terms.every(t=>all.includes(t));})]).filter(g=>g[1].length);
if(!groups.length)return'<p class="ml__empty">Nenhum resultado encontrado.</p>';
return groups.map(g=>section(g[0],g[1].map(x=>'<details class="ml__faq"><summary>'+esc(x[0])+'<span aria-hidden="true">›</span></summary><p>'+esc(x[1])+'</p></details>').join(''))).join('');
}
function helpPage(){return head('Ajuda','Encontre orientações sobre as áreas e os recursos do ANTEVÊ.')+
'<div class="ml__help-search"><input type="search" data-ml-help-search placeholder="Qual é a sua dúvida?" aria-label="Buscar na ajuda"><button type="button" class="ml__text-action" data-ml-action="help-clear">Limpar</button></div><div data-ml-help-results>'+faqResults('')+'</div>'+note();}
function render(){if(!view)return;const pages={perfil:profilePage,aparencia:appearancePage,notificacoes:notificationsPage,privacidade:privacyPage,bloqueio:locksPage,aparelhos:devicesPage,copias:backupPage,ajuda:helpPage};view.corpo.innerHTML=(pages[active]||helpPage)();}
function setNotice(v){notice=v;const el=view&&view.corpo.querySelector('.ml__notice');if(el)el.textContent=v;else if(view)render();}
function updateDrawer(){if(window.MenuLateral&&typeof window.MenuLateral.atualizarPerfil==='function')window.MenuLateral.atualizarPerfil();}
function open(id){
const titles={perfil:'Perfil',aparencia:'Aparência',notificacoes:'Notificações',privacidade:'Privacidade',bloqueio:'Bloqueio',aparelhos:'Meus aparelhos',copias:'Cópias de segurança',ajuda:'Ajuda'};
if(!titles[id])return false;active=id;notice='';
view=window.TelaInterna&&window.TelaInterna.abrir(titles[id],'menu-'+id,{semTopo:true});if(!view)return false;
view.el.classList.add('tela-interna--menu');view.el.addEventListener('click',click);view.el.addEventListener('input',input);view.el.addEventListener('change',change);view.el.addEventListener('submit',submit);render();return true;
}
function changeToggle(id,checked){
if(id.indexOf('notice-')===0){const n=read(K.notifications,N),i=Number(id.slice(7));if(i>=0&&i<6)n[i]=checked;write(K.notifications,n);return;}
if(id==='discreet'){const p=Object.assign({},V,read(K.privacy,V));p.discreet=checked;write(K.privacy,p);return;}
if(id==='customIcons'||id==='motion'){const a=Object.assign({},A,read(K.appearance,A));a[id]=checked;write(K.appearance,a);return;}
const l=Object.assign({},L,read(K.locks,L));if(id==='lock-app'){l.app=checked;if(!checked)l.appBiometric=false;}if(id==='lock-account'){l.account=checked;if(!checked)l.accountBiometric=false;}if(id==='bio-app')l.appBiometric=checked;if(id==='bio-account')l.accountBiometric=checked;write(K.locks,l);
}
function downloadBackup(share){
const payload={format:'anteve-lab-demo-backup',version:'v0.19',generatedAt:new Date().toISOString(),data:window.DADOS_FICTICIOS||{},preferences:{appearance:read(K.appearance,A),notifications:read(K.notifications,N),privacy:read(K.privacy,V),locks:read(K.locks,L),devices:read(K.devices,D)}};
const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),filename='anteve-lab-copia-demonstracao-'+today()+'.json',status=view.corpo.querySelector('[data-ml-backup-status]');
function save(){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);if(status)status.textContent='Download solicitado: '+filename;setNotice('Cópia de demonstração preparada.');}
if(share&&navigator.share&&typeof File==='function'){const file=new File([blob],filename,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:'Cópia de segurança do Antevê Lab'}).then(()=>{if(status)status.textContent='Compartilhamento concluído.';}).catch(save);return;}}
save();
}
function click(event){
const choice=event.target.closest('[data-ml-choice]');
if(choice){const group=choice.dataset.mlChoice,value=choice.dataset.mlValue;if(group==='startup'){const p=Object.assign({},V,read(K.privacy,V));p.startup=value;write(K.privacy,p);}else{const a=Object.assign({},A,read(K.appearance,A));a[group]=value;write(K.appearance,a);}render();return;}
const b=event.target.closest('[data-ml-action]');if(!b)return;const act=b.dataset.mlAction;
if(act==='photo'){const f=view.corpo.querySelector('[data-ml-photo-file]');if(f)f.click();}
else if(act==='appearance-reset'){write(K.appearance,A);setNotice('Padrão visual restaurado.');render();}
else if(act==='lock-app-create'||act==='lock-app-change'||act==='lock-account-create'||act==='lock-account-change'){const f=view.corpo.querySelector('[data-ml-form="pin"]');if(f){f.hidden=false;f.dataset.scope=act.indexOf('app')>=0?'app':'account';f.querySelector('[data-ml-pin-title]').textContent=(act.indexOf('change')>=0?'Alterar PIN demonstrativo':'Configurar PIN demonstrativo')+(f.dataset.scope==='app'?' do app':' da carteira');f.scrollIntoView({behavior:'smooth',block:'nearest'});}}
else if(act==='pin-cancel'){const f=view.corpo.querySelector('[data-ml-form="pin"]');if(f){f.reset();f.hidden=true;}}
else if(act==='lock-app-now')setNotice('Simulação concluída. Nenhum bloqueio real foi aplicado.');
else if(act==='device-rename'){const list=read(K.devices,D),d=list.find(x=>x.id===b.dataset.mlId);if(d){const value=prompt('Novo nome do aparelho fictício:',d.name);if(value&&value.trim()){d.name=value.trim().slice(0,50);write(K.devices,list);render();}}}
else if(act==='device-remove'){write(K.devices,read(K.devices,D).filter(d=>d.id!==b.dataset.mlId||d.current));setNotice('Aparelho de demonstração desconectado.');render();}
else if(act==='devices-reset'){write(K.devices,D);setNotice('Aparelhos de demonstração restaurados.');render();}
else if(act==='backup-download')downloadBackup(false);
else if(act==='backup-share')downloadBackup(true);
else if(act==='backup-import-open'){const f=view.corpo.querySelector('[data-ml-backup-file]');if(f)f.click();}
else if(act==='help-clear'){const f=view.corpo.querySelector('[data-ml-help-search]');if(f)f.value='';const r=view.corpo.querySelector('[data-ml-help-results]');if(r)r.innerHTML=faqResults('');}
}
function input(event){
const b=event.target.closest('input[name="birthday"]');if(b){const v=mask(b.value);if(v!==b.value){b.value=v;b.setSelectionRange(v.length,v.length);}}
const s=event.target.closest('[data-ml-help-search]');if(s){const r=view.corpo.querySelector('[data-ml-help-results]');if(r)r.innerHTML=faqResults(s.value);}
}
function change(event){
const t=event.target.closest('[data-ml-toggle]');if(t){changeToggle(t.dataset.mlToggle,t.checked);setNotice('Preferência salva neste aparelho.');return;}
const photo=event.target.closest('[data-ml-photo-file]');
if(photo&&photo.files&&photo.files[0]){const f=photo.files[0];photo.value='';if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>2*1024*1024){setNotice('Escolha uma foto PNG, JPEG ou WebP de até 2 MB.');return;}const reader=new FileReader();reader.onload=()=>{const p=profile();p.photo=String(reader.result||'');if(write(K.profile,p)){updateDrawer();render();setNotice('Foto atualizada localmente.');}else setNotice('Não foi possível salvar a foto neste aparelho.');};reader.onerror=()=>setNotice('Não foi possível ler a imagem escolhida.');reader.readAsDataURL(f);return;}
const file=event.target.closest('[data-ml-backup-file]');
if(file&&file.files&&file.files[0]){const picked=file.files[0];file.value='';if(picked.size>5*1024*1024){setNotice('O arquivo selecionado ultrapassa 5 MB.');return;}picked.text().then(raw=>{let data;try{data=JSON.parse(raw);}catch(_){throw Error('O arquivo não contém JSON válido.');}if(!data||data.format!=='anteve-lab-demo-backup'||!data.data||typeof data.data!=='object'||Array.isArray(data.data))throw Error('Este arquivo não é uma cópia de demonstração do ANTEVÊ Lab.');window.DADOS_FICTICIOS=data.data;if(data.preferences&&typeof data.preferences==='object')Object.keys(data.preferences).forEach(k=>{if(K[k])write(K[k],data.preferences[k]);});try{localStorage.setItem('anteve-lab-demo-restored-data',JSON.stringify(data.data));}catch(_){}const s=view.corpo.querySelector('[data-ml-backup-status]');if(s)s.textContent='Dados fictícios importados nesta sessão em '+new Date().toLocaleString('pt-BR')+'.';setNotice('Cópia de demonstração importada.');}).catch(e=>setNotice(e instanceof Error?e.message:'Não foi possível importar o arquivo.'));}
}
function submit(event){
const f=event.target.closest('[data-ml-form]');if(!f)return;event.preventDefault();
if(f.dataset.mlForm==='profile'){const v=new FormData(f),p=profile(),first=String(v.get('firstName')||'').trim(),last=String(v.get('lastName')||'').trim(),b=String(v.get('birthday')||'').trim();if(!first||!last){setNotice('Informe nome e sobrenome.');return;}if(b&&!validBirthday(b)){setNotice('Informe um dia e mês válidos, como 08/12.');return;}p.firstName=first.slice(0,40);p.lastName=last.slice(0,40);p.birthday=b;if(write(K.profile,p)){updateDrawer();render();setNotice(isBirthday(b)?'Perfil salvo. Feliz aniversário!':'Perfil salvo neste aparelho.');}else setNotice('Não foi possível salvar o perfil neste aparelho.');}
else if(f.dataset.mlForm==='pin'){const pin=String(f.elements.pin.value||''),confirm=String(f.elements.confirm.value||'');if(!/^\d{4}$/.test(pin)||pin!==confirm){setNotice('Digite e confirme os mesmos quatro dígitos.');return;}const l=Object.assign({},L,read(K.locks,L));if(f.dataset.scope==='app')l.app=true;else l.account=true;write(K.locks,l);f.reset();f.hidden=true;render();setNotice('Preferência demonstrativa ativada. O PIN não foi armazenado.');}
}
document.addEventListener('menu-item-selecionado',e=>{if(e.detail&&e.detail.id)open(e.detail.id);});
window.MenuLateralTelas={abrir:open};
})();