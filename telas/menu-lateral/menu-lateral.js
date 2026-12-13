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
['Como funciona o Modo Discreto?','O Modo discreto oculta valores financeiros em todas as telas e salva a preferência neste navegador.'],
['Como ativar PIN e biometria?','Abra Menu → Bloqueio. Configure PINs independentes de 4 dígitos para o app e para as contas; ative a autenticação do aparelho quando houver um autenticador de plataforma disponível.']]],
['Sincronização e Cópias de segurança',[
['Qual a diferença entre sincronização e cópia de segurança?','A sincronização mantém dados atualizados entre aparelhos. A cópia de segurança gera um arquivo para guardar onde preferir.'],
['Como salvar ou restaurar uma cópia?','Abra Menu → Cópias de segurança para baixar ou compartilhar uma cópia JSON completa ou restaurar um arquivo validado.'],
['Como usar o ANTEVÊ Inteligente?','Toque no ícone de brilho no topo para conhecer a área de registro e consulta inteligente.']]]
];
function read(k,d){try{const x=localStorage.getItem(k);return x?JSON.parse(x):JSON.parse(JSON.stringify(d));}catch(_){return JSON.parse(JSON.stringify(d));}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(_){return false;}}

function aplicarAparencia(value){
 const a=Object.assign({},A,value||{}),root=document.documentElement;
 const tema=a.theme==='sistema'?'sistema':a.theme==='escuro'||a.theme==='dark'?'escuro':a.theme==='claro'||a.theme==='light'?'claro':'original';
 root.setAttribute('data-tema',tema);
 if(['blue','green','purple'].includes(a.accent))root.setAttribute('data-destaque',a.accent);else root.removeAttribute('data-destaque');
 root.setAttribute('data-icones',a.icons==='soft'||a.icons==='outline'?'outline':a.icons==='bold'?'bold':'standard');
 root.setAttribute('data-indicadores',['compact','comfortable'].includes(a.indicators)?a.indicators:'standard');
 root.setAttribute('data-icones-lancamentos',a.customIcons===false?'off':'on');
 root.setAttribute('data-resumo-padrao',['day','week','month'].includes(a.summary)?a.summary:'day');
 root.setAttribute('data-animacoes',a.motion===false?'off':'on');
 const sistemaEscuro=!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);
 const resolvido=tema==='sistema'?(sistemaEscuro?'escuro':'claro'):tema;
 const meta=document.querySelector('meta[name="theme-color"]'),colors={original:'#222427',escuro:'#0e0f13',claro:'#f4f4f6'};
 if(meta)meta.setAttribute('content',colors[resolvido]);
 document.dispatchEvent(new Event('anteve-aparencia-alterada'));
}
const APP_PIN_KEY='anteve-lab-security-app-v1',ACCOUNT_PIN_KEY='anteve-lab-security-account-v1';
const APP_ATTEMPTS_KEY='anteve-lab-security-app-attempts-v1',ACCOUNT_ATTEMPTS_KEY='anteve-lab-security-account-attempts-v1';
const APP_BIO_KEY='anteve-lab-security-app-bio-v1',ACCOUNT_BIO_KEY='anteve-lab-security-account-bio-v1';
const PRIVACY_KEY='anteve-privacidade-discreto';
let securityForm={scope:'app',mode:'create'};
const maskedText=new WeakMap();
function readPinConfig(scope){try{const value=JSON.parse(localStorage.getItem(scope==='app'?APP_PIN_KEY:ACCOUNT_PIN_KEY)||'null');return value&&value.version===1&&/^[a-f0-9]{32}$/.test(value.salt||'')&&/^[a-f0-9]{64}$/.test(value.digest||'')?value:null;}catch(_){return null;}}
function bytesHex(bytes){return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');}
async function pinDigest(pin,salt){if(!crypto||!crypto.subtle)throw Error('Este navegador não oferece armazenamento criptográfico seguro.');const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);const saltBytes=Uint8Array.from((salt.match(/../g)||[]),x=>parseInt(x,16));return bytesHex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:saltBytes,iterations:180000},key,256)));}
function equalHex(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;}
function scopePinKey(scope){return scope==='app'?APP_PIN_KEY:ACCOUNT_PIN_KEY;}
function scopeAttemptKey(scope){return scope==='app'?APP_ATTEMPTS_KEY:ACCOUNT_ATTEMPTS_KEY;}
function scopeBioKey(scope){return scope==='app'?APP_BIO_KEY:ACCOUNT_BIO_KEY;}
async function verifyPin(scope,pin){const config=readPinConfig(scope);if(!config||!/^\d{4}$/.test(pin))return false;let attempts={count:0,until:0};try{attempts=Object.assign(attempts,JSON.parse(localStorage.getItem(scopeAttemptKey(scope))||'{}'));}catch(_){}if(Number(attempts.until)>Date.now())throw Error('Muitas tentativas. Aguarde '+Math.ceil((attempts.until-Date.now())/1000)+' segundos.');const actual=await pinDigest(pin,config.salt);const ok=equalHex(actual,config.digest);if(ok)localStorage.removeItem(scopeAttemptKey(scope));else{const count=Math.min(20,(Number(attempts.count)||0)+1),delay=count<5?0:Math.min(900,30*Math.pow(2,Math.min(5,count-5)));localStorage.setItem(scopeAttemptKey(scope),JSON.stringify({count:count,until:Date.now()+delay*1000}));}return ok;}
async function savePin(scope,pin,current){if(!/^\d{4}$/.test(pin))throw Error('O PIN deve ter exatamente 4 dígitos.');if(['0000','1111','1234','4321'].includes(pin))throw Error('Escolha um PIN menos previsível.');if(readPinConfig(scope)&&!(await verifyPin(scope,current||'')))throw Error('PIN atual incorreto.');const salt=bytesHex(crypto.getRandomValues(new Uint8Array(16))),digest=await pinDigest(pin,salt);localStorage.setItem(scopePinKey(scope),JSON.stringify({version:1,salt:salt,digest:digest,iterations:180000,createdAt:new Date().toISOString()}));localStorage.removeItem(scopeAttemptKey(scope));}
async function disablePin(scope,current){if(!(await verifyPin(scope,current||'')))throw Error('PIN atual incorreto.');localStorage.removeItem(scopePinKey(scope));localStorage.removeItem(scopeAttemptKey(scope));localStorage.removeItem(scopeBioKey(scope));}
function bytesFromHex(value){const out=new Uint8Array(value.length/2);for(let i=0;i<out.length;i++)out[i]=parseInt(value.slice(i*2,i*2+2),16);return out;}
async function platformAuthenticatorAvailable(){try{return !!(window.PublicKeyCredential&&navigator.credentials&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());}catch(_){return false;}}
async function enableBiometric(scope){
 if(window.AnteveCapacitor&&window.AnteveCapacitor.isAndroid()){
  const native=await window.AnteveCapacitor.registerBiometric();
  if(!native||!native.available)throw Error(native&&native.message||'O pacote Android ainda não inclui um autenticador biométrico nativo compatível.');
  localStorage.setItem(scopeBioKey(scope),JSON.stringify({platform:'capacitor',provider:native.provider||'NativeBiometric',createdAt:new Date().toISOString()}));return;
 }
 if(!await platformAuthenticatorAvailable())throw Error('Este aparelho não disponibiliza um autenticador biométrico de plataforma.');
 if(!window.isSecureContext)throw Error('A biometria exige uma conexão segura (HTTPS).');
 const challenge=crypto.getRandomValues(new Uint8Array(32)),userId=crypto.getRandomValues(new Uint8Array(16));
 const credential=await navigator.credentials.create({publicKey:{challenge:challenge,rp:{name:'Antevê Lab',id:location.hostname},user:{id:userId,name:'anteve-lab',displayName:'Antevê Lab'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
 if(!credential)throw Error('A autenticação biométrica não foi concluída.');
 localStorage.setItem(scopeBioKey(scope),JSON.stringify({platform:'webauthn',credentialId:bytesHex(new Uint8Array(credential.rawId)),createdAt:new Date().toISOString()}));
}
async function verifyBiometric(scope){
 const saved=JSON.parse(localStorage.getItem(scopeBioKey(scope))||'null');if(!saved)return false;
 if(saved.platform==='capacitor'){if(!window.AnteveCapacitor||!window.AnteveCapacitor.isAndroid())return false;return await window.AnteveCapacitor.verifyBiometric();}
 if(!/^[a-f0-9]+$/.test(saved.credentialId||''))return false;
 if(!await platformAuthenticatorAvailable())return false;
 const challenge=crypto.getRandomValues(new Uint8Array(32));
 const credential=await navigator.credentials.get({publicKey:{challenge:challenge,rpId:location.hostname,allowCredentials:[{type:'public-key',id:bytesFromHex(saved.credentialId)}],userVerification:'required',timeout:60000}});
 if(!credential)return false;const authData=new Uint8Array(credential.response.authenticatorData);
 return bytesHex(new Uint8Array(credential.rawId))===saved.credentialId&&authData.length>32&&(authData[32]&4)===4;
}
function closeSecurityDialog(root){if(root&&root.parentNode)root.parentNode.removeChild(root);}
function pinPrompt(scope,allowCancel){return new Promise(resolve=>{const title=scope==='app'?'Desbloquear aplicativo':'Autorizar acesso à conta';const root=document.createElement('div');root.className='seg__overlay';root.innerHTML='<section class="seg__dialog" role="dialog" aria-modal="true" aria-label="'+title+'"><h2>'+title+'</h2><p>Digite seu PIN de 4 dígitos para continuar.</p><form class="seg__form"><input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" aria-label="PIN de 4 dígitos" required><p class="seg__feedback" role="status"></p><div class="seg__actions">'+(allowCancel?'<button type="button" data-seg-cancel>Cancelar</button>':'')+'<button type="submit">Desbloquear</button></div></form>'+(localStorage.getItem(scopeBioKey(scope))?'<button type="button" class="seg__bio" data-seg-bio>Usar biometria do aparelho</button>':'')+'</section>';document.body.appendChild(root);const form=root.querySelector('form'),input=form.elements.pin,feedback=root.querySelector('.seg__feedback');let done=false;function finish(value){if(done)return;done=true;closeSecurityDialog(root);resolve(value);}if(allowCancel)root.querySelector('[data-seg-cancel]').addEventListener('click',()=>finish(false));form.addEventListener('submit',async e=>{e.preventDefault();if(done)return;try{if(await verifyPin(scope,input.value)){finish(true);return;}input.value='';feedback.textContent='PIN incorreto.';input.focus();}catch(error){feedback.textContent=error instanceof Error?error.message:'Não foi possível validar o PIN.';}});const bio=root.querySelector('[data-seg-bio]');if(bio)bio.addEventListener('click',async()=>{bio.disabled=true;feedback.textContent='Aguardando autenticação do aparelho…';try{if(await verifyBiometric(scope)){finish(true);return;}feedback.textContent='Biometria não confirmada. Use seu PIN.';}catch(_){feedback.textContent='Biometria não confirmada. Use seu PIN.';}finally{bio.disabled=false;}});input.focus();});}
function iniciarPrivacidade(){
 let discreet=false,prefs=Object.assign({},V,read(K.privacy,V)),saved=null;
 try{saved=localStorage.getItem(PRIVACY_KEY);discreet=saved==='true'?true:saved==='false'?false:prefs.discreet===true;}catch(_){discreet=prefs.discreet===true;}
 if(prefs.startup==='hide')discreet=true;else if(prefs.startup==='show')discreet=false;
 document.body.classList.toggle('modo-discreto',discreet);
 if(prefs.startup==='hide'||prefs.startup==='show'||saved===null){try{localStorage.setItem(PRIVACY_KEY,String(discreet));}catch(_){}}
 if(!document.body.dataset.antevePrivacyObserver){const observer=new MutationObserver(records=>{if(!document.body.classList.contains('modo-discreto'))return;records.forEach(record=>{if(record.type==='characterData')maskTextNode(record.target);else record.addedNodes.forEach(node=>scanText(node));});});observer.observe(document.body,{subtree:true,childList:true,characterData:true});document.body.dataset.antevePrivacyObserver='1';}
 scanText(document.body);
}
function maskedValue(value){return String(value).replace(/(R\$\s*)-?\s*\d{1,3}(?:\.\d{3})*(?:,\d{2})|(R\$\s*)-?\s*\d+(?:,\d{2})/g,(match,a,b)=>(a||b||'R$ ')+'••••••');}
function maskTextNode(node){if(!node||node.nodeType!==3)return;const previous=maskedText.get(node);let original=previous?previous.original:node.data;if(previous&&node.data!==previous.masked)original=node.data;const masked=maskedValue(original);if(masked!==original){maskedText.set(node,{original:original,masked:masked});if(node.data!==masked)node.data=masked;}else maskedText.delete(node);}
function scanText(node){if(!node||!document.body.classList.contains('modo-discreto'))return;if(node.nodeType===3){maskTextNode(node);return;}if(node.nodeType!==1||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/i.test(node.tagName))return;const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const list=[];while(walker.nextNode())list.push(walker.currentNode);list.forEach(maskTextNode);}
function applyDiscreet(value){const discreet=!!value;try{localStorage.setItem(PRIVACY_KEY,String(discreet));}catch(_){}document.body.classList.toggle('modo-discreto',discreet);if(discreet)scanText(document.body);else{const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),list=[];while(walker.nextNode())list.push(walker.currentNode);list.forEach(node=>{const saved=maskedText.get(node);if(saved&&node.data===saved.masked)node.data=saved.original;maskedText.delete(node);});}}
function cloneJSON(value){return JSON.parse(JSON.stringify(value));}
function updateInPlace(target,source){Object.keys(target).forEach(key=>{if(!(key in source))delete target[key];});Object.keys(source).forEach(key=>{const current=target[key],next=source[key];if(current&&next&&typeof current==='object'&&typeof next==='object'&&!Array.isArray(current)&&!Array.isArray(next))updateInPlace(current,next);else target[key]=cloneJSON(next);});}
function backupJsonSeguro(value,depth){depth=depth||0;if(depth>32)return false;if(value===null||typeof value==='string'||typeof value==='boolean')return true;if(typeof value==='number')return Number.isFinite(value);if(Array.isArray(value))return value.every(v=>backupJsonSeguro(v,depth+1));if(typeof value!=='object')return false;return Object.keys(value).every(k=>k!=='__proto__'&&k!=='prototype'&&k!=='constructor'&&backupJsonSeguro(value[k],depth+1));}
function dataIsoValida(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const p=value.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]);return d.getFullYear()===p[0]&&d.getMonth()===p[1]-1&&d.getDate()===p[2];}
function validarBackupData(data){
 if(!data||typeof data!=='object'||Array.isArray(data)||!backupJsonSeguro(data,0)||!Array.isArray(data.meses)||!data.dashboard||typeof data.dashboard!=='object'||Array.isArray(data.dashboard))return false;
 if(data.previsoesMensais!==undefined&&!Array.isArray(data.previsoesMensais))return false;
 if(data.recursos!==undefined&&(!data.recursos||typeof data.recursos!=='object'||Array.isArray(data.recursos)))return false;
 if(data.recursos&&((data.recursos.contas!==undefined&&!Array.isArray(data.recursos.contas))||(data.recursos.cartoes!==undefined&&!Array.isArray(data.recursos.cartoes))))return false;
 for(const month of data.meses){
  if(!month||typeof month!=='object'||!Number.isInteger(Number(month.ano))||!Number.isInteger(Number(month.mes))||Number(month.mes)<1||Number(month.mes)>12)return false;
  const resumo=month.resumo;if(!resumo||typeof resumo!=='object'||!Number.isFinite(Number(resumo.inicial))||!Number.isFinite(Number(resumo.previsto))||(resumo.saldo!==null&&!Number.isFinite(Number(resumo.saldo))))return false;
  if(!Array.isArray(month.serieSaldo)||!Array.isArray(month.movimentacoes))return false;
  if(!month.serieSaldo.every(point=>point&&dataIsoValida(point.data)&&Number.isFinite(Number(point.saldo))))return false;
  if(!month.movimentacoes.every(item=>item&&dataIsoValida(item.data)&&Number.isFinite(Number(item.valor))))return false;
 }
 if(data.previsoesMensais&&!data.previsoesMensais.every(item=>item&&Number.isInteger(Number(item.ano))&&Number.isInteger(Number(item.mes))&&Number(item.mes)>=1&&Number(item.mes)<=12&&Number.isFinite(Number(item.previsto))))return false;
 return true;
}
async function iniciarSeguranca(onReady){if(!readPinConfig('app')){onReady&&onReady();return true;}const ok=await pinPrompt('app',false);if(ok){onReady&&onReady();return true;}return false;}
async function autorizarConta(){if(!readPinConfig('account'))return true;return await pinPrompt('account',true);}
window.SegurancaApp={iniciar:iniciarSeguranca,autorizarConta:autorizarConta,bloquearAgora:()=>readPinConfig('app')?pinPrompt('app',false):false,aplicarModoDiscreto:applyDiscreet};

function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function profile(){const p=Object.assign({},P,read(K.profile,P));if(!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(p.photo||''))p.photo='';return p;}
function today(){const d=new Date();return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function mask(v){const s=String(v||'').replace(/\D/g,'').slice(0,4);return s.length>2?s.slice(0,2)+'/'+s.slice(2):s;}
function validBirthday(v){const m=/^(\d{2})\/(\d{2})$/.exec(String(v||'').trim());if(!m)return false;const d=+m[1],mo=+m[2],max=[0,31,29,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&d>=1&&d<=max[mo];}
function isBirthday(v){const p=today().split('-');return validBirthday(v)&&v===p[2]+'/'+p[1];}
function userIcon(){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';}
let view=null,active='',notice='';
function head(t,s){return s?'<header class="ml__page-head"><p>'+s+'</p></header>':'';}
function section(t,b){return'<section class="ml__section"><h2>'+t+'</h2>'+b+'</section>';}
function note(){return notice?'<p class="ml__notice" role="status">'+esc(notice)+'</p>':'';}
function toggle(id,title,desc,checked){return'<label class="ml__switch"><span><strong>'+title+'</strong><small>'+desc+'</small></span><input type="checkbox" data-ml-toggle="'+id+'"'+(checked?' checked':'')+'></label>';}
function choices(group,items,selected){return'<div class="ml__options" role="group" aria-label="'+group+'">'+items.map(x=>'<button type="button" data-ml-choice="'+group+'" data-ml-value="'+x[0]+'" aria-pressed="'+(x[0]===selected)+'">'+x[1]+'</button>').join('')+'</div>';}
function sessaoAtual(){try{return window.MotorSync&&typeof window.MotorSync.obterSessao==='function'?window.MotorSync.obterSessao():null;}catch(_){return null;}}
function profilePage(){
const p=profile(),sessao=sessaoAtual(),autenticada=!!(sessao&&sessao.authenticated===true&&!sessao.demo);
const first=autenticada&&typeof sessao.firstName==='string'&&sessao.firstName.trim()?sessao.firstName.trim():p.firstName;
const last=autenticada&&typeof sessao.lastName==='string'&&sessao.lastName.trim()?sessao.lastName.trim():p.lastName;
const email=autenticada&&typeof sessao.email==='string'?sessao.email.trim():'';
const name=(first+' '+last).trim(),avatar=p.photo?'<img src="'+esc(p.photo)+'" alt="Foto de perfil">':userIcon();
const birthday=isBirthday(p.birthday)?'<div class="ml__birthday" role="status"><span aria-hidden="true">🎉 🎈 ✨ 🎈 🎉</span><strong>Feliz aniversário, '+esc(first.split(/\s+/)[0]||'Usuário')+'!</strong><small>Que seu novo ciclo seja especial.</small><span aria-hidden="true">🎊 🎈 🎊</span></div>':'';
const identity=autenticada
 ?'<label>Nome<input name="firstName" type="text" maxlength="40" value="'+esc(first)+'" readonly></label><label>Sobrenome<input name="lastName" type="text" maxlength="40" value="'+esc(last)+'" readonly></label><label>E-mail<input type="email" value="'+esc(email)+'" readonly></label>'
 :'<label>Nome<input name="firstName" type="text" maxlength="40" value="'+esc(first)+'" required></label><label>Sobrenome<input name="lastName" type="text" maxlength="40" value="'+esc(last)+'" required></label>';
return head('Perfil',autenticada?'Dados da conta autenticada.':'Seus dados de demonstração neste aparelho.')+'<div class="ml__profile-hero"><button type="button" class="ml__avatar" data-ml-action="photo">'+avatar+'<span>Alterar foto</span></button><div><strong>'+esc(name)+'</strong><small>'+(autenticada?'Conta autenticada':'Perfil local · demonstração')+'</small>'+(autenticada?'<small>'+esc(email)+'</small>':'')+'</div></div>'+birthday+
section('Dados do perfil','<form class="ml__form" data-ml-form="profile">'+identity+'<label>Aniversário (opcional)<input name="birthday" type="text" inputmode="numeric" maxlength="5" placeholder="DD/MM" value="'+esc(p.birthday)+'"></label><p class="ml__hint">'+(autenticada?'Nome e e-mail vêm da sessão autenticada.':'Informe apenas o dia e o mês. Exemplo: 08/12.')+'</p><input type="file" accept="image/png,image/jpeg,image/webp" data-ml-photo-file hidden><button type="submit" class="ml__primary">Salvar perfil</button></form>')+note();
}
function appearancePage(){
 const a=Object.assign({},A,read(K.appearance,A));
 const theme=a.theme==='sistema'?'sistema':a.theme==='escuro'||a.theme==='dark'?'escuro':a.theme==='claro'||a.theme==='light'?'claro':'original';
 return head('Aparência','Personalize o visual do ANTEVÊ. As mudanças são aplicadas em tempo real e salvas neste aparelho.')+
 section('Tema','<p class="ml__help">Escolha uma apresentação oficial para todo o aplicativo.</p>'+choices('theme',[['original','Original'],['escuro','Escuro'],['claro','Claro'],['sistema','Sistema']],theme))+
 section('Cor de destaque',choices('accent',[['default','Padrão do tema'],['blue','Azul'],['green','Verde'],['purple','Roxo']],a.accent))+
 section('Estilo dos ícones',choices('icons',[['standard','Original'],['soft','Fino e leve'],['bold','Marcante']],a.icons==='outline'?'soft':a.icons))+
 section('Indicadores',choices('indicators',[['standard','Padrão'],['compact','Compacta'],['comfortable','Ampla']],a.indicators))+
 section('Resumo no Meu Mês',choices('summary',[['day','Dia'],['week','Semana'],['month','Mês']],a.summary))+
 section('Prévia','<div class="ml__preview"><span>Saldo</span><strong>R$ 1.250,00</strong><span>Diários</span><strong>R$ 85,00</strong><span>Economia</span><strong>R$ 400,00</strong></div>')+
 section('Elementos visuais',toggle('customIcons','Ícones nos lançamentos','Exibir símbolos ao lado das descrições.',a.customIcons)+toggle('motion','Animações','Controla transições, gráficos e movimentos em todo o app.',a.motion))+
 '<button type="button" class="ml__secondary" data-ml-action="appearance-reset">Restaurar padrão visual</button>'+note();
}
function notificationsPage(){
 const v=read(K.notifications,N),nativeReady=!!(window.AnteveCapacitor&&window.AnteveCapacitor.isAndroid());
 return head('Notificações','Escolha quais alertas do aplicativo deseja manter ativos. As preferências ficam salvas neste navegador.')+
 section('Avisos no aplicativo',NI.slice(0,5).map((x,i)=>toggle('notice-'+i,x[0],x[1],!!v[i])).join(''))+
 section('Notificações do aparelho',toggle('notice-5',NI[5][0],NI[5][1],!!v[5])+
 '<p class="ml__help">'+(nativeReady?'No Android, o Antevê solicita a permissão nativa quando esta opção é ativada.':'No navegador, a preferência fica salva localmente. A permissão nativa será solicitada somente quando instalado no Android com o plugin disponível.')+'</p>')+note();
}
function privacyPage(){const p=Object.assign({},V,read(K.privacy,V));let enabled=false;try{enabled=localStorage.getItem(PRIVACY_KEY)==='true';}catch(_){}return head('Privacidade','Os valores são ocultados em tempo real em todas as telas deste aplicativo.')+
section('Valores financeiros',toggle('discreet','Modo discreto','Oculta valores financeiros em todo o app.',enabled))+
section('Ao abrir o aplicativo','<p class="ml__help">Escolha a apresentação inicial dos valores.</p>'+choices('startup',[['remember','Lembrar última escolha'],['hide','Sempre ocultar'],['show','Sempre exibir']],p.startup))+note();}

function locksPage(){
const app=!!readPinConfig('app'),account=!!readPinConfig('account'),appBio=!!localStorage.getItem(APP_BIO_KEY),accountBio=!!localStorage.getItem(ACCOUNT_BIO_KEY);
function block(scope,title,enabled,bio){const label=scope==='app'?'app':'account';return section(title,
'<p class="ml__help">'+(enabled?'Protegido por PIN de 4 dígitos.':'Sem PIN cadastrado.')+'</p>'+
'<div class="ml__actions">'+
'<button type="button" class="ml__primary" data-ml-action="lock-'+label+'-'+(enabled?'change':'create')+'">'+(enabled?'Alterar PIN':'Configurar PIN')+'</button>'+
(enabled?'<button type="button" class="ml__secondary" data-ml-action="lock-'+label+'-disable">Desativar bloqueio</button>':'')+
'<button type="button" class="ml__secondary" data-ml-action="lock-'+label+'-'+(bio?'bio-disable':'bio-enable')+'">'+(bio?'Desativar biometria':'Ativar biometria')+'</button>'+
(scope==='app'&&enabled?'<button type="button" class="ml__secondary" data-ml-action="lock-app-now">Bloquear agora</button>':'')+
'</div>');}
const form=securityForm?'<form class="ml__form ml__pin-form" data-ml-form="security-pin" data-scope="'+securityForm.scope+'" data-mode="'+securityForm.mode+'"><strong>'+((securityForm.mode==='create'?'Configurar':securityForm.mode==='change'?'Alterar':'Desativar')+' PIN '+(securityForm.scope==='app'?'do app':'das contas'))+'</strong>'+
(securityForm.mode!=='create'?'<label>PIN atual<input name="current" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>':'')+
(securityForm.mode!=='disable'?'<label>Novo PIN (4 dígitos)<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" required></label><label>Confirmar novo PIN<input name="confirm" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" required></label>':'')+
'<div class="ml__form-actions"><button type="button" class="ml__secondary" data-ml-action="pin-cancel">Cancelar</button><button type="submit" class="ml__primary">Salvar</button></div></form>':'';
return head('Bloqueio','PIN independente para o aplicativo e para o acesso às contas.')+
block('app','Bloqueio do app',app,appBio)+block('account','Bloqueio de Contas',account,accountBio)+
'<p class="ml__demo-warning">Os PINs são armazenados como hashes criptográficos neste navegador. A biometria depende de um autenticador de plataforma disponível no aparelho.</p>'+form+note();
}

function devicesPage(){
const list=read(K.devices,D);
function row(d){return'<article class="ml__device"><div><strong>'+esc(d.name)+'</strong><small>'+esc(d.platform)+' · '+esc(d.last||'Sem registro')+'</small></div>'+(d.current?'<span class="ml__device-current">Atual</span>':'')+'<button type="button" class="ml__text-action" data-ml-action="device-rename" data-ml-id="'+esc(d.id)+'">Renomear</button>'+(d.current?'':'<button type="button" class="ml__text-action" data-ml-action="device-remove" data-ml-id="'+esc(d.id)+'">Desconectar</button>')+'</article>';}
return head('Meus aparelhos','Gerencie os nomes e registros locais de aparelhos. As alterações são persistidas neste navegador.')+
section('Este aparelho',list.filter(d=>d.current).map(row).join('')||'<p class="ml__help">Nenhum aparelho atual registrado.</p>')+
section('Outros aparelhos',list.filter(d=>!d.current).map(row).join('')||'<p class="ml__help">Não há outros aparelhos conectados.</p>')+
'<button type="button" class="ml__secondary" data-ml-action="devices-reset">Restaurar lista de aparelhos</button>'+note();
}
function backupPage(){
 const st=window.MotorSync&&typeof window.MotorSync.obterEstado==='function'?window.MotorSync.obterEstado():{};
 const conflito=st.conflito?'<div class="ml__conflict"><p class="ml__demo-warning">'+esc(st.conflito.mensagem||'Divergência detectada entre este aparelho e a nuvem.')+'</p><div class="ml__actions"><button type="button" class="ml__primary" data-ml-action="sync-keep-local">Usar dados deste aparelho</button><button type="button" class="ml__secondary" data-ml-action="sync-keep-cloud">Usar dados da nuvem</button></div></div>':'';
 return head('Cópias de segurança','Gere, compartilhe ou restaure um arquivo JSON e gerencie a sincronização com a nuvem.')+
 section('Cópia de segurança completa','<div class="ml__actions"><button type="button" class="ml__primary" data-ml-action="backup-download">Baixar cópia JSON</button><button type="button" class="ml__secondary" data-ml-action="backup-share">Compartilhar cópia</button></div><p class="ml__help">Exporta os dados financeiros e preferências. PINs e credenciais biométricas não são exportados.</p>')+
 section('Restaurar cópia','<button type="button" class="ml__secondary" data-ml-action="backup-import-open">Importar arquivo JSON</button><input type="file" accept=".json,application/json" data-ml-backup-file hidden><p class="ml__help">O arquivo é validado antes de substituir os dados.</p>')+
 section('Atualização dos dados','<div class="ml__actions"><button type="button" class="ml__secondary" data-ml-action="sync-refresh">Atualizar dados</button></div>'+conflito+'<p class="ml__backup-status" data-ml-backup-status>'+(st.erro?esc(st.erro):st.estado==='salvo'?'Dados sincronizados.':'Pronto para sincronizar.')+'</p>')+
 section('Exclusão de dados','<div class="ml__actions"><button type="button" class="ml__secondary" data-ml-action="sync-clear-local">Excluir dados deste aparelho</button><button type="button" class="ml__secondary" data-ml-action="sync-wipe-all">Apagar todos os dados financeiros</button></div><p class="ml__help">Excluir deste aparelho limpa apenas o cache local. Apagar todos os dados zera aparelho e nuvem (exige confirmação dupla).</p>')+note();
}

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
if(id.indexOf('notice-')===0){
 const n=read(K.notifications,N),i=Number(id.slice(7));if(i>=0&&i<6)n[i]=checked;write(K.notifications,n);window.dispatchEvent(new Event('alertas-preferencias-alteradas'));
 if(id==='notice-5'&&checked){
  if(window.AnteveCapacitor&&window.AnteveCapacitor.isAndroid()){
   window.AnteveCapacitor.requestNotificationPermission().then(function(result){
    if(!result.available){setNotice(result.message||'O plugin de notificações nativas ainda não está disponível neste pacote.');return;}
    if(!result.granted){const latest=read(K.notifications,N);latest[5]=false;write(K.notifications,latest);render();setNotice('A permissão do aparelho não foi concedida. A opção ficou desativada.');return;}
    setNotice('Permissão de notificações do aparelho concedida.');
   }).catch(function(){setNotice('Não foi possível solicitar a permissão de notificações do aparelho.');});
  }else setNotice('Preferência salva. O navegador não solicita a permissão nativa do Android.');
 }
 return;
}
if(id==='discreet'){applyDiscreet(checked);const p=Object.assign({},V,read(K.privacy,V));p.discreet=checked;p.startup='remember';write(K.privacy,p);return;}
if(id==='customIcons'||id==='motion'){const a=Object.assign({},A,read(K.appearance,A));a[id]=checked;write(K.appearance,a);aplicarAparencia(a);return;}
}
function downloadBackup(share){
const payload={format:'anteve-lab-full-backup',version:1,generatedAt:new Date().toISOString(),data:cloneJSON(window.DADOS_FICTICIOS||{}),preferences:{appearance:read(K.appearance,A),notifications:read(K.notifications,N),privacy:read(K.privacy,V),devices:read(K.devices,D)}};
const raw=JSON.stringify(payload,null,2),filename='ANTEVE-backup-'+today()+'.json',blob=new Blob([raw],{type:'application/json;charset=utf-8'}),status=view&&view.corpo.querySelector('[data-ml-backup-status]');
function save(){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);if(status)status.textContent='Download solicitado: '+filename;setNotice('Cópia JSON preparada.');}
if(share&&typeof File==='function'&&navigator.share){const file=new File([blob],filename,{type:'application/json'});if(!navigator.canShare||navigator.canShare({files:[file]})){navigator.share({files:[file],title:'Cópia de segurança ANTEVÊ'}).then(()=>{if(status)status.textContent='Compartilhamento concluído.';setNotice('Cópia compartilhada.');}).catch(error=>{if(error&&error.name==='AbortError'){setNotice('Compartilhamento cancelado.');return;}save();});return;}}
save();
}

function click(event){
const choice=event.target.closest('[data-ml-choice]');
if(choice){const group=choice.dataset.mlChoice,value=choice.dataset.mlValue;if(group==='startup'){const p=Object.assign({},V,read(K.privacy,V));p.startup=value;write(K.privacy,p);if(value==='hide')applyDiscreet(true);else if(value==='show')applyDiscreet(false);else applyDiscreet(!!p.discreet);}else{const a=Object.assign({},A,read(K.appearance,A));a[group]=value;write(K.appearance,a);aplicarAparencia(a);}render();return;}
const b=event.target.closest('[data-ml-action]');if(!b)return;const act=b.dataset.mlAction;
if(act==='photo'){const f=view.corpo.querySelector('[data-ml-photo-file]');if(f)f.click();}
else if(act==='appearance-reset'){write(K.appearance,A);aplicarAparencia(A);setNotice('Padrão visual restaurado.');render();}
else if(/^lock-(app|account)-(create|change|disable)$/.test(act)){const m=act.match(/^lock-(app|account)-(create|change|disable)$/);securityForm={scope:m[1],mode:m[2]};render();const field=view.corpo.querySelector('input[name="current"],input[name="pin"]');if(field){field.focus();field.scrollIntoView({behavior:'smooth',block:'nearest'});}}
else if(act==='pin-cancel'){securityForm=null;render();}
else if(act==='lock-app-now'){window.SegurancaApp.bloquearAgora();}
else if(/^lock-(app|account)-bio-(enable|disable)$/.test(act)){const m=act.match(/^lock-(app|account)-bio-(enable|disable)$/),scope=m[1];if(m[2]==='enable'){if(!readPinConfig(scope)){setNotice('Configure o PIN antes de ativar a biometria.');return;}enableBiometric(scope).then(()=>{setNotice('Autenticador do aparelho ativado.');render();}).catch(error=>setNotice(error instanceof Error?error.message:'Não foi possível ativar a biometria.'));}else{localStorage.removeItem(scopeBioKey(scope));setNotice('Autenticador do aparelho desativado.');render();}}
else if(act==='device-rename'){const list=read(K.devices,D),d=list.find(x=>x.id===b.dataset.mlId);if(d){const value=prompt('Novo nome do aparelho:',d.name);if(value&&value.trim()){d.name=value.trim().slice(0,50);write(K.devices,list);render();}}}
else if(act==='device-remove'){write(K.devices,read(K.devices,D).filter(d=>d.id!==b.dataset.mlId||d.current));setNotice('Aparelho removido da lista local.');render();}
else if(act==='devices-reset'){write(K.devices,D);setNotice('Lista de aparelhos restaurada.');render();}
else if(act==='backup-download')downloadBackup(false);
else if(act==='backup-share')downloadBackup(true);
else if(act==='backup-import-open'){const f=view.corpo.querySelector('[data-ml-backup-file]');if(f)f.click();}
else if(act==='sync-refresh'&&window.MotorSync){window.MotorSync.atualizarAgora().then(()=>render()).catch(e=>{const s=view.corpo.querySelector('[data-ml-backup-status]');if(s)s.textContent=e.message;});}
else if(act==='sync-keep-local'&&window.MotorSync){window.MotorSync.resolverConflito('aparelho').then(()=>render()).catch(e=>{const s=view.corpo.querySelector('[data-ml-backup-status]');if(s)s.textContent=e.message;});}
else if(act==='sync-keep-cloud'&&window.MotorSync){window.MotorSync.resolverConflito('nuvem').then(()=>render()).catch(e=>{const s=view.corpo.querySelector('[data-ml-backup-status]');if(s)s.textContent=e.message;});}
else if(act==='sync-clear-local'&&window.MotorSync){if(b.dataset.confirm!=='1'){b.dataset.confirm='1';b.textContent='Toque novamente para confirmar';return;}window.MotorSync.excluirDadosAparelho();render();}
else if(act==='sync-wipe-all'&&window.MotorSync){if(b.dataset.confirm!=='1'){b.dataset.confirm='1';b.textContent='Confirmar exclusão total (aparelho + nuvem)';return;}window.MotorSync.apagarTodosDadosFinanceiros().then(()=>render()).catch(e=>{const s=view.corpo.querySelector('[data-ml-backup-status]');if(s)s.textContent=e.message;});}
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
if(file&&file.files&&file.files[0]){const picked=file.files[0];file.value='';if(picked.size>10*1024*1024){setNotice('O arquivo selecionado ultrapassa 10 MB.');return;}picked.text().then(raw=>{let payload;try{payload=JSON.parse(raw);}catch(_){throw Error('O arquivo não contém JSON válido.');}
const validFormat=payload&&['anteve-lab-full-backup','anteve-lab-demo-backup'].includes(payload.format),data=payload&&payload.data;
if(!validFormat||!validarBackupData(data))throw Error('O arquivo não passou na validação estrutural de uma cópia ANTEVÊ completa.');
const safe=cloneJSON(data);if(!window.DADOS_FICTICIOS||typeof window.DADOS_FICTICIOS!=='object')throw Error('A estrutura de dados do aplicativo não está disponível.');
updateInPlace(window.DADOS_FICTICIOS,safe);
if(payload.preferences&&typeof payload.preferences==='object'){const prefs=payload.preferences;if(prefs.appearance&&typeof prefs.appearance==='object'){write(K.appearance,prefs.appearance);aplicarAparencia(prefs.appearance);}if(Array.isArray(prefs.notifications))write(K.notifications,prefs.notifications.slice(0,6));if(prefs.privacy&&typeof prefs.privacy==='object'){write(K.privacy,prefs.privacy);applyDiscreet(prefs.privacy.startup==='hide'||(prefs.privacy.startup!=='show'&&prefs.privacy.discreet===true));}if(Array.isArray(prefs.devices))write(K.devices,prefs.devices);}
if(window.MotorPrincipal&&typeof window.MotorPrincipal.marcarAlteracao==='function')window.MotorPrincipal.marcarAlteracao();else document.dispatchEvent(new Event('motor-principal-atualizado'));document.dispatchEvent(new Event('alertas-preferencias-alteradas'));
const st=view.corpo.querySelector('[data-ml-backup-status]');if(st)st.textContent='Dados restaurados em '+new Date().toLocaleString('pt-BR')+'.';setNotice('Cópia validada e restaurada.');}).catch(error=>setNotice(error instanceof Error?error.message:'Não foi possível importar o arquivo.'));}
}

function submit(event){
const f=event.target.closest('[data-ml-form]');if(!f)return;event.preventDefault();
if(f.dataset.mlForm==='profile'){const v=new FormData(f),p=profile(),sessao=sessaoAtual(),autenticada=!!(sessao&&sessao.authenticated===true&&!sessao.demo),first=autenticada?String(sessao.firstName||'').trim():String(v.get('firstName')||'').trim(),last=autenticada?String(sessao.lastName||'').trim():String(v.get('lastName')||'').trim(),b=String(v.get('birthday')||'').trim();if(!autenticada&&(!first||!last)){setNotice('Informe nome e sobrenome.');return;}if(b&&!validBirthday(b)){setNotice('Informe um dia e mês válidos, como 08/12.');return;}if(!autenticada){p.firstName=first.slice(0,40);p.lastName=last.slice(0,40);}p.birthday=b;if(write(K.profile,p)){updateDrawer();render();setNotice(isBirthday(b)?'Perfil salvo. Feliz aniversário!':'Perfil salvo neste aparelho.');}else setNotice('Não foi possível salvar o perfil neste aparelho.');}
else if(f.dataset.mlForm==='security-pin'){const scope=f.dataset.scope,mode=f.dataset.mode,v=new FormData(f),current=String(v.get('current')||''),pin=String(v.get('pin')||''),confirm=String(v.get('confirm')||'');const button=f.querySelector('[type="submit"]');if(button)button.disabled=true;(async()=>{try{if(mode==='disable'){await disablePin(scope,current);}else{if(pin!==confirm)throw Error('Digite e confirme o mesmo PIN de 4 dígitos.');await savePin(scope,pin,current);}securityForm=null;render();setNotice(mode==='disable'?'Bloqueio desativado.':'PIN salvo com proteção criptográfica.');}catch(error){setNotice(error instanceof Error?error.message:'Não foi possível atualizar o PIN.');}finally{if(button)button.disabled=false;}})();}
}

if(window.matchMedia){
 const systemPreference=window.matchMedia('(prefers-color-scheme: dark)');
 const refreshSystemTheme=()=>{const prefs=Object.assign({},A,read(K.appearance,A));if(prefs.theme==='sistema')aplicarAparencia(prefs);};
 if(typeof systemPreference.addEventListener==='function')systemPreference.addEventListener('change',refreshSystemTheme);
 else if(typeof systemPreference.addListener==='function')systemPreference.addListener(refreshSystemTheme);
}
let saiuParaSegundoPlano=false;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){saiuParaSegundoPlano=true;return;}
 if(saiuParaSegundoPlano&&window.SegurancaApp&&typeof window.SegurancaApp.bloquearAgora==='function'){
  saiuParaSegundoPlano=false;
  const s=read(K.security,{});
  if(s&&s.app&&s.app.hash)window.SegurancaApp.bloquearAgora();
 }
});
document.addEventListener('menu-item-selecionado',e=>{if(e.detail&&e.detail.id)open(e.detail.id);});
aplicarAparencia(Object.assign({},A,read(K.appearance,A)));
iniciarPrivacidade();
window.MenuLateralTelas={abrir:open};
})();