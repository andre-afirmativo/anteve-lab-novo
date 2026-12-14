/* SUBTELA: DESAFIOS — quadro, aportes e filtros do módulo V2 em memória. */
(function(){
  let tela=null,filter='active',formMode='',editingId=null,selected=null,unit='date',confirmId=null;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const abas=[['active','Ativos'],['scheduled','Agendados'],['achieved','Alcançados'],['closed','Encerrados']];
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hoje(){return window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date());}
  function addDays(iso,n){const p=iso.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]+n);return window.CampoData.dataISO(d);}
  function cent(v){return Math.round((Number(v)||0)*100);}
  function dateDiff(iso){return Math.ceil((new Date(iso+'T12:00:00')-new Date(hoje()+'T12:00:00'))/86400000);}
  function makeSlots(target,count,distribution){
    count=Math.max(1,Math.min(1000,count));
    const weights=Array.from({length:count},function(_,i){return distribution==='increasing'?i+1:1;}),sum=weights.reduce(function(a,b){return a+b;},0);
    let used=0;
    return weights.map(function(w,i){const part=i===count-1?target-used:Math.floor(target*w/sum);used+=part;return{id:'slot-'+Date.now()+'-'+i,targetCents:part,savedCents:0,status:'pending',events:[]};});
  }
  function dados(){
    const r=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});r.recursos=r.recursos||{};
    if(!Array.isArray(r.recursos.desafios))r.recursos.desafios=[];
    r.recursos.desafios=r.recursos.desafios.map(function(g){
      if(Array.isArray(g.slots))return hidratarDesafio(g);
      const count=Math.max(1,Number(g.total)||7),saved=Math.max(0,Number(g.progresso)||0);
      const target= g.nome==='52 semanas'?520000:14000,slots=makeSlots(target,count,'equal');
      slots.forEach(function(s,i){if(i<saved){s.savedCents=s.targetCents;s.status='done';}});
      const start='2026-12-12',end=addDays(start,g.unidade==='semanas'?count*7:count);
      return{id:g.id,name:g.nome,targetCents:target,start:start,end:end,closedAt:null,slots:slots,events:[],distribution:'equal'};
    });
    if(!r.recursos.desafios.length&&!window.MODO_DADOS_REAIS){
      const start='2026-12-12';
      const a=makeSlots(520000,52,'increasing'),b=makeSlots(14000,7,'equal');
      a.slice(0,8).forEach(function(s){s.savedCents=s.targetCents;s.status='done';});
      b.slice(0,4).forEach(function(s){s.savedCents=s.targetCents;s.status='done';});
      r.recursos.desafios=[
        {id:'desafio-52',name:'52 semanas',targetCents:520000,start:start,end:addDays(start,364),slots:a,events:[],closedAt:null,distribution:'increasing'},
        {id:'desafio-7',name:'Sem delivery 7 dias',targetCents:14000,start:start,end:addDays(start,7),slots:b,events:[],closedAt:null,distribution:'equal'}
      ];
    }
    return r.recursos.desafios;
  }
  function hidratarDesafio(g){
    if(!Array.isArray(g.slots))return g;
    const voids=new Set((g.events||[]).filter(function(e){return e&&e.kind==='void'&&e.ref;}).map(function(e){return e.ref;}));
    g.slots.forEach(function(s){
      if(s.savedCents===undefined){
        const saved=(g.events||[]).filter(function(e){return e&&e.kind==='add'&&e.slotId===s.id&&!voids.has(e.id);}).reduce(function(a,e){return a+(Number(e.amountCents)||0);},0);
        s.savedCents=saved;
      }
      if(!s.status){
        const last=(g.events||[]).slice().reverse().find(function(e){return e&&e.slotId===s.id&&(e.kind==='missed'||e.kind==='pending');});
        s.status=s.savedCents>=s.targetCents?'done':s.savedCents>0?'partial':(last&&last.kind==='missed'?'missed':'pending');
      }
    });
    return g;
  }
  function salvarLista(lista){
    window.DADOS_FICTICIOS.recursos.desafios=lista;
    if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.salvarNota==='function'){
      const nowIso=new Date().toISOString();
      const limpos=lista.map(function(g,gi){
        const gid=String(g.id||'goal-'+Date.now()+'-'+gi).replace(/[^a-zA-Z0-9-]/g,'-');
        const gidOk=gid.length>=8?gid:('goal-000-'+gid);
        g.id=gidOk;
        const start=/^\d{4}-\d{2}-\d{2}$/.test(String(g.start||''))?g.start:hoje();
        const endRaw=/^\d{4}-\d{2}-\d{2}$/.test(String(g.end||''))?g.end:start;
        const end=endRaw>=start?endRaw:start;
        const rawSlots=(Array.isArray(g.slots)&&g.slots.length)?g.slots:[{id:'slot-'+Date.now()+'-0',targetCents:Math.max(1,Math.round(Number(g.targetCents)||100)),savedCents:0,status:'pending'}];
        const slots=rawSlots.map(function(s,si){
          const sid=String(s.id||'slot-'+Date.now()+'-'+si).replace(/[^a-zA-Z0-9-]/g,'-');
          const sidOk=sid.length>=8?sid:('slot-000-'+sid);
          s.id=sidOk;
          return {id:sidOk,targetCents:Math.max(1,Math.round(Number(s.targetCents)||1))};
        });
        const targetSum=slots.reduce(function(a,s){return a+s.targetCents;},0);
        const events=[];
        rawSlots.forEach(function(s,si){
          const saved=Math.max(0,Math.round(Number(s.savedCents)||0));
          if(saved>0){
            events.push({id:'evt-add-'+gidOk.slice(-8)+'-'+si,kind:'add',slotId:s.id,amountCents:saved,ref:null,at:nowIso});
          }else if(s.status==='missed'){
            events.push({id:'evt-mis-'+gidOk.slice(-8)+'-'+si,kind:'missed',slotId:s.id,amountCents:0,ref:null,at:nowIso});
          }
        });
        return {
          id:gidOk,
          name:String(g.name||'Desafio').trim().slice(0,100)||'Desafio',
          start:start,
          end:end,
          unit:['days','weeks','months','date'].indexOf(g.unit)>=0?g.unit:'date',
          distribution:['equal','increasing','custom'].indexOf(g.distribution)>=0?g.distribution:'equal',
          targetCents:targetSum,
          createdAt:g.createdAt||nowIso,
          closedAt:g.closedAt||null,
          celebratedAt:g.celebratedAt||null,
          deleted:false,
          slots:slots,
          events:events
        };
      });
      window.MotorSync.salvarNota('juntar-v1',limpos);
    }
  }
  function total(g){return g.slots.reduce(function(s,x){return s+x.savedCents;},0);}
  function status(g){
    if(g.closedAt)return'closed';
    if(total(g)>=g.targetCents)return'achieved';
    if(g.start>hoje())return'scheduled';
    return'active';
  }
  function slotStatus(s){return s.status==='missed'?'missed':s.savedCents>=s.targetCents?'done':s.savedCents>0?'partial':'pending';}
  function formHTML(g){
    if(formMode==='create'||formMode==='edit'){
      const unitOpts=['date','days','weeks','months'].map(function(x){return'<option value="'+x+'" '+(unit===x?'selected':'')+'>'+({date:'Data final',days:'Dias',weeks:'Semanas',months:'Meses'}[x])+'</option>';}).join('');
      return '<form class="rf__form" data-desafio-form><label>Nome<input type="text" name="name" maxlength="100" required value="'+esc(g&&g.name||'')+'" placeholder="Ex.: Viagem de fim de ano"></label>'
        +'<label>Alvo (R$)<input type="number" inputmode="decimal" name="target" min="0.01" step="0.01" required value="'+(g?(g.targetCents/100).toFixed(2):'')+'"></label>'
        +window.CampoData.html('start','Início',g&&g.start||hoje())+'<label>Tipo de prazo<select name="unit" data-desafio-unit>'+unitOpts+'</select></label>'
        +'<div data-desafio-prazo>'+(unit==='date'?window.CampoData.html('end','Prazo',g&&g.end||addDays(hoje(),30)):'<label>Duração<input type="number" inputmode="numeric" name="duration" min="1" max="365" value="12" required></label>')+'</div>'
        +'<label>Quadrados (opcional)<input type="number" inputmode="numeric" name="count" min="1" max="1000" value="'+(g?g.slots.length:'')+'"></label>'
        +'<label>Distribuição<select name="distribution"><option value="equal">Valores iguais</option><option value="increasing">Valores crescentes</option></select></label>'
        +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-desafio-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+(g?'Salvar':'Criar desafio')+'</button></div></form>';
    }
    if(formMode==='partial'||formMode==='adjust'){
      const s=selected&&g&&g.slots.find(function(x){return x.id===selected.slotId;});
      return '<form class="rf__form" data-desafio-value><label>'+(formMode==='partial'?'Aporte parcial (R$)':'Valor deste quadrado (R$)')+'<input type="number" inputmode="decimal" name="amount" min="0.01" step="0.01" required value="'+(s&&formMode==='adjust'?(s.targetCents/100).toFixed(2):'')+'"></label><button type="submit" class="rf__botao">'+(formMode==='partial'?'Registrar aporte parcial':'Ajustar valor do quadrado')+'</button><button type="button" class="rf__texto-botao" data-desafio-cancelar>Cancelar</button></form>';
    }
    return '';
  }
  const IC={
    reabrir:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    encerrar:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>',
    editar:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    excluir:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>'
  };
  function render(){
    if(!tela)return;
    const list=dados(),count={};abas.forEach(function(a){count[a[0]]=list.filter(function(g){return status(g)===a[0];}).length;});
    const visible=list.filter(function(g){return status(g)===filter;});
    const cards=visible.map(function(g){
      const saved=total(g),missing=Math.max(0,g.targetCents-saved),pct=Math.min(100,g.targetCents>0?saved/g.targetCents*100:0),left=dateDiff(g.end),show= !g.closedAt&&missing>0&&left>0;
      const events=(g.events||[]).filter(function(e){return !e.voided;}).slice().reverse();
      const squares=g.slots.map(function(s,i){const st=slotStatus(s);return'<button type="button" class="rf__slot" data-slot="'+s.id+'" data-status="'+st+'" '+(g.closedAt?'disabled':'')+'><small>#'+(i+1)+'</small><strong>'+(s.targetCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+'</strong>'+(st==='done'?'✓':'')+'</button>';}).join('');
      const selectedSlot=selected&&selected.goalId===g.id?g.slots.find(function(s){return s.id===selected.slotId;}):null;
      const acaoTopo=g.closedAt?'Reabrir':'Encerrar';
      return '<article class="rf__card rf__desafio"><div class="rf__nota-topo"><strong>'+esc(g.name)+'</strong><div class="rf__inline-acoes">'
        +'<button type="button" class="rf__icone-acao" data-desafio-close="'+g.id+'" aria-label="'+acaoTopo+'" title="'+acaoTopo+'">'+(g.closedAt?IC.reabrir:IC.encerrar)+'</button>'
        +'<button type="button" class="rf__icone-acao" data-desafio-edit="'+g.id+'" aria-label="Editar" title="Editar">'+IC.editar+'</button>'
        +'<button type="button" class="rf__icone-acao rf__icone-acao--perigo" data-desafio-delete="'+g.id+'" aria-label="Excluir" title="Excluir">'+IC.excluir+'</button>'
        +'</div></div>'
        +(confirmId===g.id?'<div class="rf__confirmar"><p>Excluir desafio?</p><button type="button" class="rf__texto-botao" data-desafio-cancelar>Cancelar</button><button type="button" class="rf__texto-botao" data-desafio-confirmar>Confirmar exclusão</button></div>':'')
        +(formMode==='edit'&&editingId===g.id?formHTML(g):'')
        +'<div class="rf__hero-pair"><strong>'+moeda.format(saved/100)+'</strong><span>/ '+moeda.format(g.targetCents/100)+'</span></div><div class="rf__trilho"><span style="width:'+pct.toFixed(1)+'%"></span></div>'
        +'<p class="rf__nota">'+pct.toLocaleString('pt-BR',{maximumFractionDigits:1})+'% · Prazo '+window.CampoData.dataBR(g.end)+' · Falta '+moeda.format(missing/100)+(left<0?' · Prazo vencido':'')+'</p>'
        +(show?'<div class="rf__guidance"><h4>Ritmo sugerido</h4><div><span>Por dia</span><strong>'+moeda.format(Math.ceil(missing/left)/100)+'</strong></div><div><span>Por semana</span><strong>'+moeda.format(Math.ceil(missing/Math.max(1,left/7))/100)+'</strong></div><div><span>Por mês</span><strong>'+moeda.format(Math.ceil(missing/Math.max(1,left/30))/100)+'</strong></div></div>':'')
        +'<div class="rf__board-head"><strong>Quadro do desafio</strong><span>'+g.slots.filter(function(s){return slotStatus(s)==='done';}).length+' de '+g.slots.length+'</span></div><div class="rf__challenge-board">'+squares+'</div>'
        +(selectedSlot?'<section class="rf__slot-details"><h4>Quadrado #'+(g.slots.indexOf(selectedSlot)+1)+'</h4><p class="rf__nota">Alvo: '+moeda.format(selectedSlot.targetCents/100)+' · Guardado: '+moeda.format(selectedSlot.savedCents/100)+' · Falta: '+moeda.format(Math.max(0,selectedSlot.targetCents-selectedSlot.savedCents)/100)+'</p>'
          +(selectedSlot.savedCents<selectedSlot.targetCents?'<button type="button" class="rf__texto-botao" data-slot-complete="'+selectedSlot.id+'">'+(selectedSlot.savedCents?'Concluir valor restante':'Concluir quadrado')+'</button>':'')
          +(selectedSlot.savedCents>0?'<button type="button" class="rf__texto-botao" data-slot-undo="'+selectedSlot.id+'">Desfazer aporte</button>':'<button type="button" class="rf__texto-botao" data-slot-missed="'+selectedSlot.id+'">Não realizado</button>')
          +(selectedSlot.status==='missed'?'<button type="button" class="rf__texto-botao" data-slot-reset="'+selectedSlot.id+'">Voltar a pendente</button>':'')
          +(slotStatus(selectedSlot)!=='done'?'<button type="button" class="rf__texto-botao" data-slot-partial="'+selectedSlot.id+'">Aporte parcial</button><button type="button" class="rf__texto-botao" data-slot-adjust="'+selectedSlot.id+'">Ajustar valor do quadrado</button>'+(formMode==='partial'||formMode==='adjust'?formHTML(g):''):'')+'</section>':'')
        +'<details class="rf__manage"><summary>Histórico de aportes · '+events.length+'</summary><div class="rf__manage-body"><ul class="rf__lista">'+(events.map(function(ev){return'<li class="lm__item"><div class="lm__linha-wrap">'+window.LinhaMovimentacao.render({id:ev.id,nome:'Aporte · '+g.name+' · quadrado #'+(g.slots.findIndex(function(s){return s.id===ev.slotId;})+1),data:ev.date,tipo:'saida',tipoLancamento:'economia',valor:ev.amountCents/100},{clicavel:false})+'</div><button type="button" class="rf__texto-botao" data-event-void="'+ev.id+'">Reverter</button></li>';}).join('')||'<li class="rf__vazio">Nenhum aporte registrado.</li>')+'</ul></div></details></article>';
    }).join('');
    tela.corpo.innerHTML='<section class="rf"><button type="button" class="rf__botao" data-desafio-novo>+ Criar desafio</button>'
      +(formMode==='create'?formHTML(null):'')
      +'<nav class="rf__filtros rf__filtros--quatro">'+abas.map(function(a){return'<button type="button" data-desafio-filter="'+a[0]+'" class="'+(filter===a[0]?'rf__filtro--ativo':'')+'">'+a[1]+(count[a[0]]?' · '+count[a[0]]:'')+'</button>';}).join('')+'</nav>'
      +(cards||'<p class="rf__vazio">Nenhum desafio nesta aba.</p>')
      +'</section>';
    window.CampoData.iniciar(tela.corpo);
  }
  function click(e){
    const f=e.target.closest('[data-desafio-filter]');if(f){filter=f.dataset.desafioFilter;selected=null;render();return;}
    if(e.target.closest('[data-desafio-novo]')){e.preventDefault();formMode='create';editingId=null;unit='date';render();return;}
    const edit=e.target.closest('[data-desafio-edit]');if(edit){formMode='edit';editingId=edit.dataset.desafioEdit;unit='date';render();return;}
    const close=e.target.closest('[data-desafio-close]');if(close){const g=dados().find(function(x){return x.id===close.dataset.desafioClose;});if(g){g.closedAt=g.closedAt?null:new Date().toISOString();filter=g.closedAt?'closed':status(g);salvarLista(dados());}render();return;}
    const del=e.target.closest('[data-desafio-delete]');if(del){confirmId=del.dataset.desafioDelete;render();return;}
    if(e.target.closest('[data-desafio-cancelar]')){formMode='';confirmId=null;render();return;}
    if(e.target.closest('[data-desafio-confirmar]')){const a=dados(),i=a.findIndex(function(g){return g.id===confirmId;});if(i>=0){a.splice(i,1);salvarLista(a);}confirmId=null;render();return;}
    const sq=e.target.closest('[data-slot]');if(sq){const g=dados().find(function(x){return x.slots.some(function(s){return s.id===sq.dataset.slot;});});if(g){selected={goalId:g.id,slotId:sq.dataset.slot};render();}return;}
    const g=selected&&dados().find(function(x){return x.id===selected.goalId;});
    let slot=g&&g.slots.find(function(x){return x.id===selected.slotId;});
    const complete=e.target.closest('[data-slot-complete]');if(complete&&g&&slot){const missing=Math.max(0,slot.targetCents-slot.savedCents);if(missing){slot.savedCents+=missing;slot.status='done';g.events.push({id:'event-'+Date.now(),slotId:slot.id,amountCents:missing,date:hoje()});salvarLista(dados());}render();return;}
    const undo=e.target.closest('[data-slot-undo]');if(undo&&g&&slot){slot.savedCents=0;slot.status='pending';g.events.filter(function(x){return x.slotId===slot.id&&!x.voided;}).forEach(function(x){x.voided=true;});salvarLista(dados());render();return;}
    const missed=e.target.closest('[data-slot-missed]');if(missed&&slot){slot.status='missed';salvarLista(dados());render();return;}
    const reset=e.target.closest('[data-slot-reset]');if(reset&&slot){slot.status='pending';salvarLista(dados());render();return;}
    const partial=e.target.closest('[data-slot-partial]');if(partial&&slot){formMode='partial';render();return;}
    const adjust=e.target.closest('[data-slot-adjust]');if(adjust&&slot){formMode='adjust';render();return;}
    const event=e.target.closest('[data-event-void]');if(event&&g){const ev=g.events.find(function(x){return x.id===event.dataset.eventVoid;});if(ev&&!ev.voided){ev.voided=true;slot=g.slots.find(function(x){return x.id===ev.slotId;});if(slot){slot.savedCents=Math.max(0,slot.savedCents-ev.amountCents);slot.status=slot.savedCents>=slot.targetCents?'done':slot.savedCents>0?'partial':'pending';}salvarLista(dados());}render();}
  }
  function mudar(e){
    if(e.target&&e.target.name==='unit'){
      unit=e.target.value;
      const area=tela.corpo.querySelector('[data-desafio-prazo]');
      const atual=dados().find(function(x){return x.id===editingId;});
      if(area){
        area.innerHTML=unit==='date'?window.CampoData.html('end','Prazo',atual&&atual.end||addDays(hoje(),30)):'<label>Duração<input type="number" inputmode="numeric" name="duration" min="1" max="365" value="12" required></label>';
        window.CampoData.iniciar(tela.corpo);
      }
    }
  }
  function submit(e){
    const f=e.target.closest('[data-desafio-form]');if(f){
      e.preventDefault();const name=f.elements.name.value.trim(),target=cent(f.elements.target.value),start=f.elements.start.value,u=f.elements.unit.value;unit=u;
      if(!name||target<=0||!start)return;
      const end=u==='date'?f.elements.end.value:addDays(start,Number(f.elements.duration.value)*(u==='weeks'?7:u==='months'?30:1));
      const count=Number(f.elements.count.value)||Math.min(52,u==='weeks'?Number(f.elements.duration.value):7),distribution=f.elements.distribution.value;
      if(!end||count<1)return;
      if(formMode==='edit'){
        const g=dados().find(function(x){return x.id===editingId;});
        if(g){
          const oldSlots=g.slots.slice(),oldSaved=total(g),next=makeSlots(target,count,distribution);
          let remaining=Math.min(oldSaved,target);
          next.forEach(function(s){s.savedCents=Math.min(s.targetCents,remaining);remaining-=s.savedCents;s.status=s.savedCents>=s.targetCents?'done':s.savedCents>0?'partial':'pending';});
          g.events=(g.events||[]).map(function(ev){const oldIndex=oldSlots.findIndex(function(s){return s.id===ev.slotId;});return Object.assign({},ev,{slotId:next[Math.min(Math.max(0,oldIndex),next.length-1)].id});});
          g.name=name;g.targetCents=target;g.start=start;g.end=end;g.slots=next;
        }
      }
      else dados().push({id:'challenge-'+Date.now(),name:name,targetCents:target,start:start,end:end,slots:makeSlots(target,count,distribution),events:[],closedAt:null,distribution:distribution});
      salvarLista(dados());
      formMode='';editingId=null;render();return;
    }
    const v=e.target.closest('[data-desafio-value]');
    if(v&&selected){
      e.preventDefault();
      const goal=dados().find(function(x){return x.id===selected.goalId;});
      const targetSlot=goal&&goal.slots.find(function(x){return x.id===selected.slotId;});
      const amount=cent(v.elements.amount.value);
      if(!goal||!targetSlot||amount<=0)return;
      if(formMode==='partial'){
        const added=Math.min(amount,Math.max(0,targetSlot.targetCents-targetSlot.savedCents));
        targetSlot.savedCents+=added;
        targetSlot.status=targetSlot.savedCents>=targetSlot.targetCents?'done':'partial';
        goal.events.push({id:'event-'+Date.now(),slotId:targetSlot.id,amountCents:added,date:hoje()});
      }else{
        targetSlot.targetCents=amount;
        targetSlot.status=targetSlot.savedCents>=amount?'done':targetSlot.savedCents>0?'partial':'pending';
      }
      salvarLista(dados());
      formMode='';render();
    }
  }
  function abrir(){
    tela=window.TelaInterna.abrir('Desafios','desafios');if(!tela)return;
    tela.el.addEventListener('click',click);tela.corpo.addEventListener('change',mudar);tela.corpo.addEventListener('submit',submit);
    formMode='';editingId=null;render();
  }
  window.SubtelaDesafios={abrir:abrir};
})();