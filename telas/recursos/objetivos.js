/* SUBTELA: OBJETIVOS — jornada financeira, histórico e etapas. */
(function(){
  let tela=null,formMode='',recordId=null,advanceId=null,correctId=null,stepGoalId=null,editStep=null,deleteId=null,visibility='active';
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hoje(){return window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date());}
  function centavos(v){return Math.round((Number(v)||0)*100);}
  function dias(iso){const a=new Date(hoje()+'T12:00:00'),b=new Date(iso+'T12:00:00');return Math.ceil((b-a)/86400000);}
  function dados(){
    const r=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});r.recursos=r.recursos||{};
    if(!Array.isArray(r.recursos.objetivos))r.recursos.objetivos=[];
    r.recursos.objetivos=r.recursos.objetivos.map(function(o){
      if(o.amountCents!==undefined)return o;
      const initial=centavos(o.atual),target=centavos(o.alvo);
      return{id:o.id,nome:o.nome,name:o.nome||'Objetivo',start:'2026-12-01',end:'2027-06-30',amountCents:target,savedCents:initial,advances:[{id:o.id+'-base',amountCents:initial,at:'2026-12-12T12:00:00.000Z'}],archived:false,steps:[]};
    });
    return r.recursos.objetivos;
  }
  function salvarLista(lista){
    window.DADOS_FICTICIOS.recursos.objetivos=lista;
    if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.salvarNota==='function'){
      const nowIso=new Date().toISOString();
      const limpos=lista.map(function(o){
        const id=String(o.id||'obj-'+Date.now()).replace(/[^a-zA-Z0-9-]/g,'-');
        const idOk=id.length>=8?id:('obj-0000-'+id);
        o.id=idOk;
        const start=/^\d{4}-\d{2}-\d{2}$/.test(String(o.start||''))?o.start:hoje();
        const endRaw=/^\d{4}-\d{2}-\d{2}$/.test(String(o.end||''))?o.end:start;
        const end=endRaw>=start?endRaw:start;
        const item={
          id:idOk,
          name:String(o.name||o.nome||'Objetivo').trim().slice(0,100)||'Objetivo',
          start:start,
          end:end,
          amountCents:Math.max(1,Math.round(Number(o.amountCents)||0)),
          savedCents:Math.max(0,Math.round(Number(o.savedCents)||0)),
          archived:!!o.archived
        };
        if(o.history&&typeof o.history==='object')item.history=o.history;
        return item;
      });
      window.MotorSync.salvarNota('objectives-history-v1',limpos);
      const stepGroups=lista.filter(function(o){return Array.isArray(o.steps)&&o.steps.length;}).map(function(o){
        return {
          objectiveId:o.id,
          updatedAt:nowIso,
          steps:(o.steps||[]).slice(0,50).map(function(s,idx){
            const sid=String(s.id||'step-'+Date.now()+'-'+idx).replace(/[^a-zA-Z0-9-]/g,'-');
            const sidOk=sid.length>=8?sid:('step-000-'+sid);
            s.id=sidOk;
            if(!s.createdAt)s.createdAt=nowIso;
            return {
              id:sidOk,
              label:String(s.label||'Etapa').trim().slice(0,120)||'Etapa',
              done:!!s.done,
              createdAt:s.createdAt,
              completedAt:s.done?(s.completedAt||nowIso):null
            };
          })
        };
      });
      window.MotorSync.salvarNota('objective-steps-v1',stepGroups);
    }
  }
  function addStep(obj,step){obj.steps=obj.steps||[];obj.steps.push(step);}
  function renderFormulario(){
    const o=dados().find(function(x){return x.id===recordId;});
    if(formMode==='create'||formMode==='edit')return '<form class="rf__form" data-objetivo-form><label>Nome<input type="text" name="name" maxlength="100" required value="'+esc(o&&o.name||'')+'" placeholder="Ex.: Reserva de emergência"></label>'
      +window.CampoData.html('start','Início',o&&o.start||hoje())+window.CampoData.html('end','Prazo',o&&o.end||hoje())
      +'<label>Valor da meta (R$)<input type="number" inputmode="decimal" name="target" min="0.01" step="0.01" required value="'+(o?((o.amountCents||0)/100).toFixed(2):'')+'" placeholder="0,00"></label>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-objetivo-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+(o?'Salvar':'Criar')+'</button></div></form>';
    if(formMode==='advance'||formMode==='correct'){
      const o=dados().find(function(x){return x.id===recordId;}),a=o&&o.advances.find(function(x){return x.id===advanceId;});
      return '<form class="rf__form" data-objetivo-valor><p class="rf__apoio">'+(formMode==='advance'?'Avançar no objetivo':'Corrigir avanço')+'</p><label>Valor (R$)<input type="number" inputmode="decimal" name="amount" min="0.01" step="0.01" value="'+(a&&formMode==='correct'?(a.amountCents/100).toFixed(2):'')+'" required></label><div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-objetivo-cancelar>Cancelar</button><button type="submit" class="rf__botao">Salvar</button></div></form>';
    }
    if(formMode==='step')return '<form class="rf__form" data-objetivo-step><label>Descrição da etapa<input type="text" name="label" maxlength="120" required placeholder="Ex.: Primeira etapa"></label><button type="submit" class="rf__botao">Adicionar etapa</button><button type="button" class="rf__texto-botao" data-objetivo-cancelar>Cancelar</button></form>';
    if(formMode==='edit-step'){
      const o=dados().find(function(x){return x.id===recordId;}),s=o&&o.steps.find(function(x){return x.id===editStep;});
      return '<form class="rf__form" data-objetivo-step-edit><label>Descrição da etapa<input type="text" name="label" maxlength="120" required value="'+esc(s&&s.label||'')+'"></label><button type="submit" class="rf__botao">Salvar</button><button type="button" class="rf__texto-botao" data-objetivo-cancelar>Cancelar</button></form>';
    }
    return '';
  }
  const IC_OBJ={
    reabrir:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    arquivar:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>',
    editar:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    excluir:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>'
  };
  let deleteStepKey=null;
  function render(){
    if(!tela)return;
    const lista=dados().filter(function(o){return visibility==='all'||o.archived===(visibility==='archived');});
    const archived=dados().some(function(o){return o.archived;});
    const cards=lista.map(function(o){
      const pct=o.amountCents>0?Math.min(100,o.savedCents/o.amountCents*100):0,left=Math.max(0,o.amountCents-o.savedCents),daysLeft=dias(o.end);
      const history=(o.advances||[]).slice().sort(function(a,b){return String(b.at).localeCompare(String(a.at));});
      const steps=o.steps||[],done=steps.filter(function(s){return s.done;}).length;
      const status=o.archived?'Arquivado':left===0?'Alcançado':daysLeft<0?'Prazo encerrado':daysLeft===0?'Encerra hoje':daysLeft===1?'1 dia restante':daysLeft+' dias restantes';
      const acaoArq=o.archived?'Reabrir':'Arquivar';
      const formNoCard=recordId===o.id&&formMode&&formMode!=='create'?renderFormulario():'';
      return '<article class="rf__card rf__objetivo"><div class="rf__nota-topo"><strong>'+esc(o.name)+'</strong><div class="rf__inline-acoes">'
        +'<button type="button" class="rf__icone-acao" data-objetivo-archive="'+o.id+'" aria-label="'+acaoArq+'" title="'+acaoArq+'">'+(o.archived?IC_OBJ.reabrir:IC_OBJ.arquivar)+'</button>'
        +'<button type="button" class="rf__icone-acao" data-objetivo-edit="'+o.id+'" aria-label="Editar" title="Editar">'+IC_OBJ.editar+'</button>'
        +'<button type="button" class="rf__icone-acao rf__icone-acao--perigo" data-objetivo-delete="'+o.id+'" aria-label="Excluir" title="Excluir">'+IC_OBJ.excluir+'</button>'
        +'</div></div>'
        +(deleteId===o.id?'<div class="rf__confirmar"><p>Excluir objetivo?</p><button type="button" class="rf__texto-botao" data-objetivo-cancelar-delete>Cancelar</button><button type="button" class="rf__texto-botao" data-objetivo-confirm-delete>Confirmar exclusão</button></div>':'')
        +formNoCard
        +'<div class="rf__hero-pair"><strong>'+moeda.format(o.savedCents/100)+'</strong><span>/ '+moeda.format(o.amountCents/100)+'</span></div><div class="rf__trilho"><span style="width:'+pct.toFixed(1)+'%"></span></div>'
        +'<p class="rf__nota">'+Math.round(pct)+'% · '+status+' · De '+window.CampoData.dataBR(o.start)+' até '+window.CampoData.dataBR(o.end)+'</p>'
        +(!o.archived?'<button type="button" class="rf__botao rf__botao--secundario" data-objetivo-advance="'+o.id+'">+ Avançar no objetivo</button>':'')
        +'<details class="rf__manage"><summary>Histórico de avanços ('+history.length+')</summary><div class="rf__manage-body"><ul class="rf__lista">'+(history.map(function(a){return '<li class="lm__item"><div class="lm__linha-wrap">'+window.LinhaMovimentacao.render({id:a.id,nome:'Avanço · '+o.name,data:String(a.at).slice(0,10),tipo:'saida',tipoLancamento:'economia',valor:a.amountCents/100},{clicavel:false})+'</div><button class="rf__icone-acao" type="button" data-objetivo-correct="'+o.id+'" data-avanco="'+a.id+'" aria-label="Corrigir avanço" title="Corrigir">'+IC_OBJ.editar+'</button></li>';}).join('')||'<li class="rf__vazio">Nenhum avanço registrado ainda.</li>')+'</ul></div></details>'
        +'<details class="rf__manage"'+(deleteStepKey&&deleteStepKey.indexOf(o.id+':')===0?' open':'')+'><summary>Minha jornada · '+done+' de '+steps.length+' etapas</summary><div class="rf__manage-body"><ul class="rf__journey">'+steps.map(function(s){const sk=o.id+':'+s.id;return '<li><label><input type="checkbox" data-step-toggle="'+o.id+'" data-step="'+s.id+'" '+(s.done?'checked':'')+' '+(o.archived?'disabled':'')+'><span class="'+(s.done?'rf__concluido':'')+'">'+esc(s.label)+'</span></label><span class="rf__inline-acoes"><button type="button" class="rf__icone-acao" data-step-edit="'+o.id+'" data-step="'+s.id+'" aria-label="Editar etapa" title="Editar">'+IC_OBJ.editar+'</button><button type="button" class="rf__icone-acao rf__icone-acao--perigo" data-step-delete="'+o.id+'" data-step="'+s.id+'" aria-label="Remover etapa" title="Remover">'+IC_OBJ.excluir+'</button></span></li>'+(deleteStepKey===sk?'<li class="rf__confirmar"><p>Remover etapa?</p><button type="button" class="rf__texto-botao" data-step-cancel-del>Cancelar</button><button type="button" class="rf__texto-botao" data-step-confirm-del="'+o.id+'" data-step="'+s.id+'">Confirmar exclusão</button></li>':'');}).join('')+'</ul>'
        +(!o.archived?'<button type="button" class="rf__texto-botao" data-objetivo-step="'+o.id+'">+ Adicionar etapa</button>':'')+'</div></details></article>';
    }).join('');
    tela.corpo.innerHTML='<section class="rf"><button class="rf__botao" type="button" data-objetivo-novo>+ Criar objetivo</button>'
      +(formMode==='create'?renderFormulario():'')
      +(archived?'<nav class="rf__filtros"><button type="button" data-objetivo-filter="active" class="'+(visibility==='active'?'rf__filtro--ativo':'')+'">Ativos</button><button type="button" data-objetivo-filter="archived" class="'+(visibility==='archived'?'rf__filtro--ativo':'')+'">Arquivados</button><button type="button" data-objetivo-filter="all" class="'+(visibility==='all'?'rf__filtro--ativo':'')+'">Todos</button></nav>':'')
      +(cards||'<p class="rf__vazio">'+(visibility==='archived'?'Nenhum objetivo arquivado.':'Nenhum objetivo cadastrado.')+'</p>')+'</section>';
    window.CampoData.iniciar(tela.corpo);
  }
  function click(e){
    const novo=e.target.closest('[data-objetivo-novo]');if(novo){formMode='create';recordId=null;render();return;}
    const f=e.target.closest('[data-objetivo-filter]');if(f){visibility=f.dataset.objetivoFilter;render();return;}
    const edit=e.target.closest('[data-objetivo-edit]');if(edit){formMode='edit';recordId=edit.dataset.objetivoEdit;render();return;}
    const advance=e.target.closest('[data-objetivo-advance]');if(advance){formMode='advance';recordId=advance.dataset.objetivoAdvance;advanceId=null;render();return;}
    const correct=e.target.closest('[data-objetivo-correct]');if(correct){formMode='correct';recordId=correct.dataset.objetivoCorrect;advanceId=correct.dataset.avanco;render();return;}
    const archive=e.target.closest('[data-objetivo-archive]');if(archive){const o=dados().find(function(x){return x.id===archive.dataset.objetivoArchive;});if(o){o.archived=!o.archived;salvarLista(dados());}render();return;}
    const del=e.target.closest('[data-objetivo-delete]');if(del){deleteId=del.dataset.objetivoDelete;render();return;}
    const addStep=e.target.closest('[data-objetivo-step]');if(addStep){formMode='step';recordId=addStep.dataset.objetivoStep;render();return;}
    const editStepButton=e.target.closest('[data-step-edit]');if(editStepButton){formMode='edit-step';recordId=editStepButton.dataset.stepEdit;editStep=editStepButton.dataset.step;render();return;}
    const removeStep=e.target.closest('[data-step-delete]');if(removeStep){deleteStepKey=removeStep.dataset.stepDelete+':'+removeStep.dataset.step;render();return;}
    if(e.target.closest('[data-step-cancel-del]')){deleteStepKey=null;render();return;}
    const confStep=e.target.closest('[data-step-confirm-del]');if(confStep){const o=dados().find(function(x){return x.id===confStep.dataset.stepConfirmDel;});if(o){o.steps=o.steps.filter(function(s){return s.id!==confStep.dataset.step;});salvarLista(dados());}deleteStepKey=null;render();return;}
    if(e.target.closest('[data-objetivo-cancelar]')){formMode='';render();return;}
    if(e.target.closest('[data-objetivo-cancelar-delete]')){deleteId=null;render();return;}
    if(e.target.closest('[data-objetivo-confirm-delete]')){salvarLista(dados().filter(function(o){return o.id!==deleteId;}));deleteId=null;render();return;}
  }
  function change(e){
    const t=e.target.closest('[data-step-toggle]');if(!t)return;
    const o=dados().find(function(x){return x.id===t.dataset.stepToggle;});const s=o&&o.steps.find(function(x){return x.id===t.dataset.step;});
    if(s){s.done=t.checked;s.completedAt=t.checked?new Date().toISOString():null;salvarLista(dados());}render();
  }
  function submit(e){
    const f=e.target.closest('[data-objetivo-form]');if(f){
      e.preventDefault();const name=f.elements.name.value.trim(),start=f.elements.start.value,end=f.elements.end.value,amount=centavos(f.elements.target.value);
      if(!name||!start||!end||end<start||amount<=0)return;
      const lista=dados();
      if(formMode==='edit'){const o=lista.find(function(x){return x.id===recordId;});if(o){o.name=name;o.start=start;o.end=end;o.amountCents=amount;}}
      else lista.push({id:'objetivo-'+Date.now(),name:name,start:start,end:end,amountCents:amount,savedCents:0,advances:[],archived:false,steps:[]});
      salvarLista(lista);
      formMode='';recordId=null;render();return;
    }
    const v=e.target.closest('[data-objetivo-valor]');if(v){
      e.preventDefault();const amount=centavos(v.elements.amount.value);if(amount<=0)return;
      const o=dados().find(function(x){return x.id===recordId;});if(!o)return;
      if(formMode==='advance'){o.advances.push({id:'avanco-'+Date.now(),amountCents:amount,at:new Date().toISOString()});o.savedCents=o.advances.reduce(function(s,a){return s+a.amountCents;},0);}
      else{const a=o.advances.find(function(x){return x.id===advanceId;});if(a){a.amountCents=amount;o.savedCents=o.advances.reduce(function(s,x){return s+x.amountCents;},0);}}
      salvarLista(dados());
      formMode='';render();return;
    }
    const step=e.target.closest('[data-objetivo-step]');if(step){e.preventDefault();const o=dados().find(function(x){return x.id===recordId;});if(o){o.steps.push({id:'step-'+Date.now(),label:step.elements.label.value.trim(),done:false});salvarLista(dados());}formMode='';render();return;}
    const stepEditForm=e.target.closest('[data-objetivo-step-edit]');if(stepEditForm){e.preventDefault();const o=dados().find(function(x){return x.id===recordId;}),s=o&&o.steps.find(function(x){return x.id===editStep;});if(s){s.label=stepEditForm.elements.label.value.trim();salvarLista(dados());}formMode='';render();}
  }
  function abrir(){
    tela=window.TelaInterna.abrir('Objetivos','objetivos');if(!tela)return;
    tela.corpo.addEventListener('click',click);tela.corpo.addEventListener('change',change);tela.corpo.addEventListener('submit',submit);
    formMode='';recordId=null;deleteId=null;render();
  }
  window.SubtelaObjetivos={abrir:abrir};
})();