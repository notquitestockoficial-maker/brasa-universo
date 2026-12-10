(() => {
  const dialog=document.querySelector('#profile-dialog');
  const entry=document.querySelector('#profile-open');
  // a pagina 3D manda para /#conta: abre a janela de conta assim que o site carregar
  if (location.hash==='#conta') addEventListener('load',()=>entry?.click(),{once:true});
  const form=document.querySelector('#profile-form');
  const login=document.querySelector('#profile-login');
  const tabs=[...document.querySelectorAll('[data-profile-mode]')];
  const switcher=dialog.querySelector('.profile-switch');
  const save=document.querySelector('#profile-save');
  const logout=document.querySelector('#profile-logout');
  const fields=document.querySelector('#account-fields');
  const card=document.querySelector('#account-card');
  const status=document.querySelector('#profile-status');
  const outfit = form.elements.outfit;
  const outfitAccess = document.querySelector('#outfit-access');
  const pwForm=document.querySelector('#password-form');
  let profile=null;
  let busy=false;

  async function api(action, data={}) {
    const response=await fetch('/api/profile',action?{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,...data})
    }:{});
    const answer=await response.json();
    if (!response.ok) throw new Error(answer.error || 'Não foi possível acessar a conta.');
    return answer;
  }

  const needsAccount=()=>!profile || !profile.account;
  function show(mode) {
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.profileMode===mode));
    const title=mode==='entrar'?'Entrar em Brasa':profile?.account?'Configurações':profile?'Complete seu cadastro':'Criar conta';
    dialog.querySelector('h2').textContent=title;
    form.hidden=mode==='entrar';
    login.hidden=mode!=='entrar';
    switcher.hidden=Boolean(profile);
    logout.hidden=!profile;
    entry.textContent=profile?'Minha conta':'Entrar';
    fields.hidden=!needsAccount();
    for (const el of fields.querySelectorAll('input')) el.required=needsAccount() && el.name!=='terms' ? true : false;
    fields.querySelector('[name=terms]').required=needsAccount();
    card.hidden=!profile?.account;
    pwForm.hidden=mode==='entrar' || !profile?.account;
    document.querySelector('#settings-char').hidden=!profile?.account;
    if (profile?.account) {
      card.innerHTML='';
      const rows=[['Nome',profile.account.nome],['E-mail',profile.account.email],['CPF',profile.account.cpf]];
      for (const [k,v] of rows) { const p=document.createElement('p'); const b=document.createElement('b'); b.textContent=k; p.append(b,' ',v); card.append(p); }
    }
    for (const option of form.querySelectorAll("[data-member-frame]")) option.disabled=!profile?.rewards?.supporter;
    if (profile) {
      for (const key of ['name','avatar','frame']) form.elements[key].value=profile[key];
      window.dispatchEvent(new CustomEvent('brasa-avatar',{detail:profile.avatar}));
    }
    const member=Boolean(profile?.rewards?.supporter);
    for (const option of outfit.querySelectorAll('[data-member-outfit]')) option.disabled=!member;
    outfit.value=member ? profile.outfit || 'padrao' : 'padrao';
    outfitAccess.textContent=member?'Trajes exclusivos liberados para esta conta.':'🔒 Trajes exclusivos para apoiadores ou compradores do e-book com acesso confirmado.';
    previewOutfit();
    dialog.dataset.frame=form.elements.frame.value;
    save.textContent=needsAccount()?(profile?'Concluir cadastro':'Criar conta'):'Salvar alterações';
    announce();
  }
  function announce() {
    window.__brasaProfile=profile;
    window.dispatchEvent(new CustomEvent('brasa-profile',{detail:profile}));
  }

  async function run(button, task) {
    if (busy) return;
    busy=true;
    button.disabled=true;
    status.textContent='';
    try { await task(); }
    catch (error) { status.textContent=error instanceof SyntaxError?'Conta indisponível agora.':error.message; }
    finally { busy=false; button.disabled=false; }
  }

  api().then(answer=>{ if (answer.profile) { profile=answer.profile; entry.textContent='Minha conta'; announce(); } }).catch(()=>{});
  function toast(text) {
    let t=document.querySelector('#brasa-toast');
    if (!t) { t=document.createElement('p'); t.id='brasa-toast'; t.className='brasa-toast'; t.setAttribute('role','status'); document.body.append(t); }
    t.textContent=text; t.classList.add('on');
    clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),3800);
  }
  const cpf=form.elements.cpf;
  cpf.addEventListener('input',()=>{
    const d=cpf.value.replace(/\D/g,'').slice(0,11);
    cpf.value=d.replace(/^(\d{3})(\d)/,'$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/,'$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/,'.$1-$2');
  });

  dialog.addEventListener('click',event=>{
    if (event.target!==dialog) return;
    const bounds=dialog.getBoundingClientRect();
    if (event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) dialog.close();
  });
  window.addEventListener('brasa-profile-updated',event=>{
    profile=event.detail;
    window.dispatchEvent(new CustomEvent('brasa-avatar',{detail:profile.avatar}));
    announce();
  });
  entry.addEventListener('click',()=>run(entry,async()=>{
    dialog.showModal();
    const answer=await api();
    profile=answer.profile;
    show('criar');
  }));
  for (const tab of tabs) tab.addEventListener('click',()=>{ status.textContent=''; show(tab.dataset.profileMode); });
  function previewOutfit() {
    window.dispatchEvent(new CustomEvent('brasa-outfit',{detail:outfit.value || 'padrao'}));
  }
  outfit.addEventListener('change',previewOutfit);
  form.elements.frame.addEventListener('change',()=>{dialog.dataset.frame=form.elements.frame.value;});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    run(save,async()=>{
      const data=Object.fromEntries(new FormData(form));
      data.terms=form.elements.terms.checked;
      const answer=await api(needsAccount()?'cadastrar':'salvar',data);
      profile=answer.profile;
      form.elements.password.value='';
      show('criar');
      dialog.close();
      toast(data.cpf?'Conta criada. Bem-vindo a Brasa, '+profile.name+'!':'Alterações salvas.');
    });
  });
  login.addEventListener('submit',event=>{
    event.preventDefault();
    run(login.querySelector('button[type=submit]'),async()=>{
      const answer=await api('login',{login:login.elements.login.value,password:login.elements.password.value});
      login.reset();
      profile=answer.profile;
      show('criar');
      dialog.close();
      toast('Bem-vindo de volta, '+profile.name+'!');
    });
  });
  document.querySelector('#profile-code-login').addEventListener('click',event=>run(event.currentTarget,async()=>{
    const answer=await api('entrar',{code:login.elements.code.value});
    login.reset();
    profile=answer.profile;
    show('criar');
    status.textContent=profile.account?'Você entrou em Brasa.':'Você entrou. Complete o cadastro para usar e-mail ou CPF.';
  }));
  pwForm.addEventListener('submit',event=>{
    event.preventDefault();
    run(pwForm.querySelector('button'),async()=>{
      const f=pwForm.elements;
      if (f.next.value!==f.confirm.value) throw new Error('As duas senhas novas não são iguais.');
      await api('senha',{current:f.current.value,next:f.next.value});
      pwForm.reset();
      status.textContent='Senha trocada. Outros aparelhos conectados foram desconectados.';
    });
  });
  logout.addEventListener('click',()=>run(logout,async()=>{
    await api('sair');
    profile=null;
    form.reset();
    show('criar');
    status.textContent='Sessão encerrada.';
  }));
})();
