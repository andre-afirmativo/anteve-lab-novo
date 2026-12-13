/* Ponte opcional de capacidades nativas Android via Capacitor. A Web não depende dela. */
(function(){
'use strict';
function platform(){const c=window.Capacitor;if(!c)return'web';try{return typeof c.getPlatform==='function'?c.getPlatform():(c.platform||'web')}catch(_){return'web'}}
function isAndroid(){const c=window.Capacitor;if(!c||platform()!=='android')return false;try{return typeof c.isNativePlatform==='function'?!!c.isNativePlatform():true}catch(_){return false}}
function plugins(){return window.Capacitor&&window.Capacitor.Plugins||{}}
function biometricPlugin(){const p=plugins();return p.NativeBiometric||p.BiometricAuth||null}
async function checkBiometric(){
 if(!isAndroid())return{available:false,reason:'web'};
 const p=biometricPlugin();if(!p||typeof p.isAvailable!=='function')return{available:false,reason:'plugin-unavailable',message:'O pacote Android ainda não inclui o plugin biométrico nativo.'};
 try{const s=await p.isAvailable();const available=typeof s==='boolean'?s:!!(s&&(s.isAvailable===true||s.available===true||s.biometryType));return{available:available,provider:p===plugins().NativeBiometric?'NativeBiometric':'BiometricAuth',status:s}}
 catch(e){return{available:false,reason:'check-failed',message:e&&e.message||'Não foi possível consultar a biometria.'}}
}
async function verifyBiometric(reason){
 const state=await checkBiometric();if(!state.available)throw Error(state.message||'Autenticador biométrico nativo indisponível.');
 const p=biometricPlugin();if(typeof p.verifyIdentity!=='function')throw Error('O plugin biométrico não oferece verifyIdentity.');
 await p.verifyIdentity({reason:reason||'Confirmar identidade',title:'Antevê',subtitle:'Autenticação do aparelho',description:'Confirme sua identidade para continuar.'});return true
}
async function registerBiometric(){const state=await checkBiometric();if(!state.available)return state;await verifyBiometric('Ativar biometria para o Antevê');return{available:true,provider:state.provider}}
async function checkNotificationPermission(){
 if(!isAndroid())return{available:false,granted:false,reason:'web'};
 const p=plugins().LocalNotifications;if(!p)return{available:false,granted:false,reason:'plugin-unavailable',message:'O pacote Android ainda não inclui o plugin LocalNotifications.'};
 if(typeof p.checkPermissions!=='function')return{available:true,granted:false,reason:'permission-check-unavailable'};
 const s=await p.checkPermissions();return{available:true,granted:!!(s&&(s.display==='granted'||s.notifications==='granted'||s.granted===true)),permissions:s}
}
async function requestNotificationPermission(){
 if(!isAndroid())return{available:false,granted:false,reason:'web'};
 const p=plugins().LocalNotifications;if(!p||typeof p.requestPermissions!=='function')return{available:false,granted:false,reason:'plugin-unavailable',message:'O pacote Android ainda não inclui o plugin LocalNotifications.'};
 const s=await p.requestPermissions();return{available:true,granted:!!(s&&(s.display==='granted'||s.notifications==='granted'||s.granted===true)),permissions:s}
}
async function scheduleNotifications(items){
 if(!isAndroid())return{available:false,reason:'web'};
 const p=plugins().LocalNotifications;if(!p||typeof p.schedule!=='function')return{available:false,reason:'plugin-unavailable'};
 const notifications=(Array.isArray(items)?items:[]).map((x,i)=>({id:Number(x&&x.id)||i+1,title:String(x&&x.title||'Antevê'),body:String(x&&x.body||''),schedule:x&&x.schedule||undefined,extra:x&&x.extra||undefined}));
 return await p.schedule({notifications:notifications})
}
window.AnteveCapacitor=Object.freeze({platform:platform,isAndroid:isAndroid,checkBiometric:checkBiometric,registerBiometric:registerBiometric,verifyBiometric:verifyBiometric,checkNotificationPermission:checkNotificationPermission,requestNotificationPermission:requestNotificationPermission,scheduleNotifications:scheduleNotifications});
})();