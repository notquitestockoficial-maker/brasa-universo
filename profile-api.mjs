const COOKIE = '__Host-brasa';
const SESSION_AGE = 30 * 86400;
const TOKEN = /^[a-f0-9]{48}$/;
const AVATARS = ['lucas', 'viajante', 'ferreiro'];
const AVATAR_PATTERN = /^m[0-4][0-4][0-2][0-4][0-2]$/;
const MEMBER_FRAMES = ['chama', 'runa'];
const FRAMES = ['brasa', 'cristal', 'epica', ...MEMBER_FRAMES];
const MEMBER_OUTFITS = ['guardiao','crepusculo'];
const OUTFITS = ['padrao',...MEMBER_OUTFITS];
const DEFAULT_OUTFIT = 'padrao';
const GUIDE_MILESTONES = 12;

const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const token = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const digest = async value => hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))));

const CPF_ONLY = v => String(v ?? '').replace(/\D/g, '');
function validCpf(v) {
  const c = CPF_ONLY(v);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  for (const n of [9, 10]) {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i);
    if (((s * 10) % 11) % 10 !== Number(c[n])) return false;
  }
  return true;
}
const LEGACY_CLASS = {lucas:'0',viajante:'3',ferreiro:'1'};
const classOf = avatar => LEGACY_CLASS[avatar] ?? (AVATAR_PATTERN.test(avatar) ? avatar[4] : null);
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
let tableReady = false;
async function cpfKey(env, db) {
  if (env.CPF_KEY) return env.CPF_KEY;
  if (!tableReady) { await db.prepare('CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)').run(); tableReady = true; }
  let row = await db.prepare("SELECT v FROM settings WHERE k='cpf_key'").first();
  if (!row) {
    await db.prepare("INSERT OR IGNORE INTO settings VALUES('cpf_key',?)").bind(hex(crypto.getRandomValues(new Uint8Array(32)))).run();
    row = await db.prepare("SELECT v FROM settings WHERE k='cpf_key'").first();
  }
  return row.v;
}
async function cpfHash(cpf, env) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.CPF_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('cpf:' + CPF_ONLY(cpf)))));
}
async function hashPw(pw, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, base, 256);
  return 'pbkdf2$100000$' + hex(salt) + '$' + hex(new Uint8Array(bits));
}
async function checkPw(pw, stored) {
  const [, , s] = String(stored).split('$');
  if (!s) return false;
  const salt = new Uint8Array(s.match(/../g).map(h => parseInt(h, 16)));
  const again = await hashPw(pw, salt);
  if (again.length !== stored.length) return false;
  let d = 0; for (let i = 0; i < again.length; i++) d |= again.charCodeAt(i) ^ stored.charCodeAt(i);
  return d === 0;
}
function identity(data) {
  const fullName = String(data.fullName ?? '').replace(/\s+/g, ' ').trim().normalize('NFC');
  const email = String(data.email ?? '').trim().toLowerCase();
  const birth = String(data.birth ?? '').trim();
  const pw = data.password;
  if (fullName.length < 5 || fullName.length > 80 || !/^[\p{L} '.-]+$/u.test(fullName) || !fullName.includes(' ')) return 'Escreva seu nome completo.';
  if (!EMAIL.test(email) || email.length > 200) return 'Confira o e-mail.';
  if (!validCpf(data.cpf)) return 'CPF inválido. Confira os números.';
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth), born = b ? Date.UTC(+b[1], +b[2] - 1, +b[3]) : NaN;
  if (!b || isNaN(born) || born > Date.now() - 13 * 365.25 * 864e5 || +b[1] < 1900) return 'Confira a data de nascimento (mínimo 13 anos).';
  if (typeof pw !== 'string' || pw.length < 10 || pw.length > 200) return 'A senha precisa ter pelo menos 10 caracteres.';
  if (data.terms !== true && data.terms !== 'on') return 'Aceite os termos e a política de privacidade para continuar.';
  return { fullName, email, birth, pw, cpf: CPF_ONLY(data.cpf) };
}

const cookie = (value, age) => COOKIE+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;

function result(body, status=200, session) {
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  if (session!==undefined) headers['Set-Cookie']=cookie(session,session?SESSION_AGE:0);
  return Response.json(body,{status,headers});
}

function readCookie(request) {
  return request.headers.get('Cookie')?.split(';').map(part=>part.trim()).find(part=>part.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
}

function profileData(data) {
  if (typeof data.name!=='string') return null;
  const name=data.name.trim().normalize('NFC');
  if (name.length<2 || name.length>28 || !/^[\p{L}\p{N} ._-]+$/u.test(name) ||
      !(AVATARS.includes(data.avatar) || AVATAR_PATTERN.test(data.avatar)) || !FRAMES.includes(data.frame)) return null;
  if (data.outfit!==undefined && !OUTFITS.includes(data.outfit)) return null;
  return {name,avatar:data.avatar,frame:data.frame,outfit:data.outfit};
}

export async function profileApi(request, db, env = {}) {
  const time=Math.floor(Date.now()/1000);
  const clientSession=readCookie(request);
  const sessionHash=TOKEN.test(clientSession || '')?await digest(clientSession):null;
  const current=()=>sessionHash?db.prepare(
    'SELECT p.id,p.name,p.avatar,p.frame,p.outfit FROM profiles p JOIN sessions s ON p.id=s.profile_id WHERE token_hash=? AND expires_at>?'
  ).bind(sessionHash,time).first():null;
  const makeSession=async(id,value)=>db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await digest(value),id,time+SESSION_AGE);
  const cleaned=({name,avatar,frame})=>({name,avatar,frame,outfit:DEFAULT_OUTFIT});

  const accountOf=async id=>id?await db.prepare('SELECT email,cpf_tail,full_name FROM accounts WHERE profile_id=?').bind(id).first():null;
  const rewardsOf = id => db.prepare(
    'SELECT completed,class_spent,supporter,listed FROM brasa_rewards WHERE profile_id=?'
  ).bind(id).first();
  const withAccount = async p => {
    const account = await accountOf(p.id);
    if (!account) return {...cleaned(p),account:null};
    const rewards = await rewardsOf(p.id);
    return {
      ...cleaned(p),
      outfit:rewards?.supporter === 1 && OUTFITS.includes(p.outfit) ? p.outfit : DEFAULT_OUTFIT,
      account:{email:account.email,cpf:'***.***.***-'+account.cpf_tail,nome:account.full_name},
      rewards:{
        completed:rewards?.completed === 1,
        classSpent:rewards?.class_spent === 1,
        supporter:rewards?.supporter === 1,
        listed:rewards?.listed === 1
      }
    };
  };
  if (request.method==='GET') {
    if (new URL(request.url).searchParams.get('membros') === '1') {
      const {results} = await db.prepare(
        'SELECT p.name FROM brasa_rewards r JOIN accounts a ON a.profile_id=r.profile_id ' +
        'JOIN profiles p ON p.id=r.profile_id WHERE r.supporter=1 AND r.listed=1 ' +
        'ORDER BY r.confirmed_at DESC,p.id LIMIT 100'
      ).all();
      return result({membros:results});
    }
    const profile=await current();
    return result({profile:profile?await withAccount(profile):null});
  }
  if (request.method!=='POST' || request.headers.get('Origin')!==new URL(request.url).origin ||
      !request.headers.get('Content-Type')?.startsWith('application/json')) {
    return result({error:'Solicitação inválida.'},403);
  }
  const length=Number(request.headers.get('Content-Length'));
  if (length>4096) return result({error:'Solicitação grande demais.'},413);
  const data=await request.json().catch(()=>null);
  if (!data || typeof data!=='object') return result({error:'Dados inválidos.'},400);
  if (data.action==='sair') {
    if (sessionHash) await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(sessionHash).run();
    return result({profile:null},200,'');
  }
  if (data.action==='entrar') {
    const code=typeof data.code==='string'?data.code.trim().toLowerCase():'';
    const profile=TOKEN.test(code)?await db.prepare('SELECT id,name,avatar,frame,outfit FROM profiles WHERE code_hash=?')
      .bind(await digest(code)).first():null;
    if (!profile) return result({error:'Código de acesso inválido.'},401);
    const session=token();
    const insertSession=await makeSession(profile.id,session);
    await db.batch([db.prepare('DELETE FROM sessions WHERE profile_id=? AND expires_at<=?').bind(profile.id,time),insertSession]);
    return result({profile:await withAccount(profile)},200,session);
  }

  if (data.action==='login') {
    env={...env,CPF_SECRET:await cpfKey(env,db)};
    const who=String(data.login ?? '').trim().toLowerCase();
    const key=CPF_ONLY(who).length===11 && !who.includes('@') ? 'cpf:'+await cpfHash(who,env) : 'email:'+who;
    const since=time-900;
    const fails=await db.prepare('SELECT COUNT(*) n FROM login_fails WHERE who=? AND at>?').bind(key,since).first();
    if (fails?.n>=8) return result({error:'Muitas tentativas. Espere 15 minutos.'},429);
    const acc=key.startsWith('cpf:')
      ? await db.prepare('SELECT profile_id,pass FROM accounts WHERE cpf_hash=?').bind(key.slice(4)).first()
      : await db.prepare('SELECT profile_id,pass FROM accounts WHERE email=?').bind(who).first();
    if (!acc || typeof data.password!=='string' || !(await checkPw(data.password,acc.pass))) {
      await db.prepare('INSERT INTO login_fails VALUES(?,?)').bind(key,time).run();
      return result({error:'E-mail, CPF ou senha incorretos.'},401);
    }
    const profile=await db.prepare('SELECT id,name,avatar,frame,outfit FROM profiles WHERE id=?').bind(acc.profile_id).first();
    const session=token();
    await db.batch([db.prepare('DELETE FROM login_fails WHERE who=?').bind(key),await makeSession(profile.id,session)]);
    return result({profile:await withAccount(profile)},200,session);
  }
  if (data.action==='cadastrar') {
    env={...env,CPF_SECRET:await cpfKey(env,db)};
    const who=identity(data);
    if (typeof who==='string') return result({error:who},400);
    const edits=profileData(data);
    if (!edits) return result({error:'Dê um nome de 2 a 28 letras ao seu personagem.'},400);
    if (MEMBER_FRAMES.includes(edits.frame) || MEMBER_OUTFITS.includes(edits.outfit)) return result({error:'Visual exclusivo de apoiadores e compradores do e-book.'},403);
    const hash=await cpfHash(who.cpf,env);
    const taken=await db.prepare('SELECT email=? e, cpf_hash=? c FROM accounts WHERE email=? OR cpf_hash=?').bind(who.email,hash,who.email,hash).first();
    if (taken) return result({error:taken.c?'Este CPF já tem cadastro. Entre com ele.':'Este e-mail já tem cadastro. Entre com ele.'},409);
    const existing=await current();
    if (existing) { const was=classOf(existing.avatar); if (was!==null && classOf(edits.avatar)!==was) return result({error:'A classe foi escolhida pela cápsula e não pode ser trocada.'},409); }
    const id=existing?.id || crypto.randomUUID(), session=token();
    const ops=[];
    if (existing) ops.push(db.prepare('UPDATE profiles SET name=?,avatar=?,frame=? WHERE id=?').bind(edits.name,edits.avatar,edits.frame,id));
    else ops.push(db.prepare('INSERT INTO profiles(id,code_hash,name,avatar,frame) VALUES(?,?,?,?,?)').bind(id,await digest(token()),edits.name,edits.avatar,edits.frame));
    ops.push(db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?,?,?,?)').bind(id,who.email,hash,who.cpf.slice(-2),who.fullName,who.birth,await hashPw(who.pw),time));
    ops.push(await makeSession(id,session));
    await db.batch(ops);
    return result({profile:await withAccount({id,...edits})},201,session);
  }

  if (data.action==='senha') {
    const me=await current();
    if (!me) return result({error:'Entre novamente para trocar a senha.'},401);
    const acc=await db.prepare('SELECT pass FROM accounts WHERE profile_id=?').bind(me.id).first();
    if (!acc) return result({error:'Complete o cadastro antes de trocar a senha.'},400);
    const key='senha:'+me.id;
    const fails=await db.prepare('SELECT COUNT(*) n FROM login_fails WHERE who=? AND at>?').bind(key,time-900).first();
    if (fails?.n>=8) return result({error:'Muitas tentativas. Espere 15 minutos.'},429);
    if (typeof data.current!=='string' || !(await checkPw(data.current,acc.pass))) {
      await db.prepare('INSERT INTO login_fails VALUES(?,?)').bind(key,time).run();
      return result({error:'Senha atual incorreta.'},401);
    }
    if (typeof data.next!=='string' || data.next.length<10 || data.next.length>200) return result({error:'A nova senha precisa ter pelo menos 10 caracteres.'},400);
    if (data.next===data.current) return result({error:'A nova senha precisa ser diferente da atual.'},400);
    await db.batch([
      db.prepare('UPDATE accounts SET pass=? WHERE profile_id=?').bind(await hashPw(data.next),me.id),
      db.prepare('DELETE FROM sessions WHERE profile_id=? AND token_hash<>?').bind(me.id,sessionHash),
      db.prepare('DELETE FROM login_fails WHERE who=?').bind(key)
    ]);
    return result({ok:true});
  }
  if (['resgatar-guia','trocar-classe','membro-visivel'].includes(data.action)) {
    const me = await current();
    if (!me || !(await accountOf(me.id))) return result({error:'Entre em uma conta cadastrada para continuar.'},401);

    if (data.action === 'resgatar-guia') {
      if (!Number.isSafeInteger(data.progress) || data.progress < GUIDE_MILESTONES) {
        return result({error:'Conclua os 12 marcos do guia para abrir o baú.'},422);
      }
      await db.prepare(
        'INSERT INTO brasa_rewards (profile_id,completed) VALUES (?,1) ' +
        'ON CONFLICT(profile_id) DO UPDATE SET completed=1'
      ).bind(me.id).run();
    } else if (data.action === 'trocar-classe') {
      if (typeof data.classe !== 'string' || !/^[0-4]$/.test(data.classe) || classOf(me.avatar) === data.classe) {
        return result({error:'Escolha uma classe diferente da atual.'},422);
      }
      const avatar = AVATAR_PATTERN.test(me.avatar) ? me.avatar : 'm00000';
      const replacement = avatar.slice(0,4) + data.classe + avatar.slice(5);
      const changed = await db.prepare(
        'UPDATE brasa_rewards SET class_spent=1,replacement_avatar=? ' +
        'WHERE profile_id=? AND class_spent=0 AND (completed=1 OR supporter=1) ' +
        'AND EXISTS (SELECT 1 FROM profiles WHERE id=brasa_rewards.profile_id AND avatar=?) RETURNING profile_id'
      ).bind(replacement,me.id,me.avatar).first();
      if (!changed) {
        return result({error:'A troca já foi usada ou ainda está bloqueada. Atualize seu perfil para conferir.'},409);
      }
    } else {
      if (typeof data.visivel !== 'boolean') return result({error:'Escolha se deseja publicar seu apelido.'},422);
      const changed = await db.prepare(
        'UPDATE brasa_rewards SET listed=? WHERE profile_id=? AND supporter=1'
      ).bind(Number(data.visivel),me.id).run();
      if (changed.meta.changes !== 1) return result({error:'A comunidade de membros exige apoio confirmado.'},403);
    }
    return result({profile:await withAccount(await current())});
  }
  if (data.action!=='salvar' && data.action!=='criar') return result({error:'Ação inválida.'},400);
  const edits=profileData(data);
  if (!edits) return result({error:'Use de 2 a 28 letras ou números no nome e selecione um visual.'},400);
  if (data.action==='salvar') {
    const existing=await current();
    if (!existing) return result({error:'Entre novamente para salvar.'},401);
    const was=classOf(existing.avatar);
    if (was!==null && classOf(edits.avatar)!==was) return result({error:'A classe foi escolhida pela cápsula e não pode ser trocada.'},409);
    const outfit = edits.outfit ?? (MEMBER_OUTFITS.includes(existing.outfit) && (await rewardsOf(existing.id))?.supporter === 1 ? existing.outfit : DEFAULT_OUTFIT);
    const premium = MEMBER_FRAMES.includes(edits.frame) || MEMBER_OUTFITS.includes(outfit);
    const saved = await db.prepare(
      'UPDATE profiles SET name=?,avatar=?,frame=?,outfit=? WHERE id=? AND avatar=? ' +
      'AND (?=0 OR EXISTS (SELECT 1 FROM brasa_rewards WHERE profile_id=profiles.id AND supporter=1)) ' +
      'RETURNING id,name,avatar,frame,outfit'
    ).bind(edits.name,edits.avatar,edits.frame,outfit,existing.id,existing.avatar,Number(premium)).first();
    if (!saved) {
      if (premium && (await rewardsOf(existing.id))?.supporter !== 1) {
        return result({error:'Visual exclusivo de apoiadores e compradores do e-book.'},403);
      }
      return result({error:'O visual mudou. Reabra o perfil para editar.'},409);
    }
    return result({profile:await withAccount(saved)});
  }
  if (MEMBER_FRAMES.includes(edits.frame) || MEMBER_OUTFITS.includes(edits.outfit)) return result({error:'Visual exclusivo de apoiadores e compradores do e-book.'},403);
  const id=crypto.randomUUID(),code=token(),session=token();
  await db.batch([
    db.prepare('INSERT INTO profiles(id,code_hash,name,avatar,frame) VALUES(?,?,?,?,?)').bind(id,await digest(code),edits.name,edits.avatar,edits.frame),
    await makeSession(id,session)
  ]);
  return result({profile:edits,code},201,session);
}
