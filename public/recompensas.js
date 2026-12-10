(() => {
  const element = id => document.getElementById(id);
  const cards = element('journal-episodes');
  const form = element('class-exchange');
  const optin = element('member-optin');
  let progress = Number(element('guide-meter').value);
  let profile = window.__brasaProfile;
  let pending = false;
  let completionAttempted = false;

  async function request(action, data) {
    const response = await fetch('/api/profile', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,...data})
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Não foi possível salvar.');
    window.dispatchEvent(new CustomEvent('brasa-profile-updated',{detail:result.profile}));
  }

  function render() {
    cards.replaceChildren(...[4,8,12,Infinity].map((threshold,index)=>{
      const link = document.createElement('a');
      const img = document.createElement('img');
      const label = document.createElement('span');
      const episode = index+1;
      const complete = progress>=threshold;
      const current = index===Math.min(3,[4,8,12].filter(value=>progress>=value).length);
      link.href='#ep'+episode;
      link.classList.toggle('journal-new',current);
      img.src='assets/episodio-'+episode+'.webp';
      img.alt='';
      img.loading='lazy';
      label.textContent='Episódio '+episode+' · '+(complete?'Finalizado':current?index===3?'Novo episódio':'Missão atual':'A seguir');
      link.append(img,label);
      return link;
    }));
    const rewards = profile?.rewards;
    const show = Boolean(profile?.account && (progress===12 || rewards?.completed || rewards?.supporter));
    element('class-chest').hidden=!show;
    form.hidden=!show || rewards?.classSpent || !(rewards?.completed || rewards?.supporter);
    element('class-state').textContent=rewards?.classSpent?'Item usado. Sua classe é definitiva.':'O baú permite uma única troca definitiva.';
    optin.hidden=!rewards?.supporter;
    optin.textContent=rewards?.listed?'Ocultar meu personagem':'Mostrar meu personagem na comunidade';
    element('member-status').textContent=rewards?.supporter?'Benefícios de membro liberados. Escolha seu traje e sua moldura nas configurações do perfil.':'🔒 Benefícios exclusivos bloqueados até a confirmação do apoio.';
    if (show && progress===12 && !rewards?.completed && !completionAttempted) {
      completionAttempted=true;
      request('resgatar-guia',{progress}).catch(error=>{
        element('class-feedback').textContent=error.message;
      });
    }
  }

  async function updateMembers() {
    const response = await fetch('/api/profile?membros=1');
    if (!response.ok) return;
    const result = await response.json();
    element('member-names').replaceChildren(...result.membros.map(({name})=>{
      const item=document.createElement('li');
      item.textContent=name;
      return item;
    }));
  }

  window.addEventListener('brasa-guide-progress',event=>{progress=event.detail; render();});
  window.addEventListener('brasa-profile',event=>{if (!event.detail?.account || event.detail.account.email!==profile?.account?.email) completionAttempted=false; profile=event.detail; render();});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (pending) return;
    pending=true;
    try {
      await request('trocar-classe',{classe:form.elements.classe.value});
      element('class-feedback').textContent='Classe atualizada.';
      form.reset();
    } catch(error) {
      element('class-feedback').textContent=error.message;
    } finally {pending=false;}
  });
  optin.addEventListener('click',async ()=>{
    optin.disabled=true;
    try {await request('membro-visivel',{visivel:!profile?.rewards?.listed}); await updateMembers();}
    catch(error) {element('member-status').textContent=error.message;}
    finally {optin.disabled=false;}
  });
  const pixKey = element('support-pix-key');
  element('support-pix-copy').addEventListener('click',async ()=>{
    try {
      await navigator.clipboard.writeText(pixKey.value);
      element('support-pix-status').textContent='Chave Pix copiada.';
    } catch {
      pixKey.focus();
      pixKey.select();
      element('support-pix-status').textContent='Chave selecionada. Use a opção de copiar do seu dispositivo.';
    }
  });
  render();
  updateMembers().catch(()=>{});
})();
