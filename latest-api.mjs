const verified = {
  label:'Gancho · Episódio 4',
  hook:'Três guildas atrás do Lucas. Pra onde ele deve correr?',
  link:'https://www.instagram.com/kauaniversoo/'
};

function fromMedia(media) {
  const candidates=media.filter(item=>item.media_type==='VIDEO' &&
    /\b(?:EP\.?\s*|episódio\s+)(\d+)/i.test(item.caption || '') &&
    /^https:\/\/www\.instagram\.com\/(?:[^/]+\/)?(?:p|reel)\/[A-Za-z0-9_-]+\/?$/.test(item.permalink || ''));
  const latest=candidates.sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp))[0];
  if (!latest) return null;
  const episode=latest.caption.match(/\b(?:EP\.?\s*|episódio\s+)(\d+)/i)[1];
  const question=latest.caption.match(/[^\n.!?]{5,240}\?/g)?.at(-1)?.trim();
  return {
    label:'Gancho · Episódio '+episode,
    hook:question || 'Qual foi a sua escolha no último episódio?',
    link:latest.permalink
  };
}

export async function latestEpisode(request, env, context) {
  if (!env.BRASA_INSTAGRAM_TOKEN) return Response.json(verified);
  const cacheKey=new Request(new URL('/api/ultimo-episodio',request.url));
  const cached=await caches.default.match(cacheKey);
  if (cached) return cached;
  try {
    const account=await fetch('https://graph.instagram.com/me?fields=user_id,username',{
      headers:{Authorization:'Bearer '+env.BRASA_INSTAGRAM_TOKEN},signal:AbortSignal.timeout(4000)
    });
    const {user_id,username}=await account.json();
    if (!account.ok || username?.toLowerCase()!=='kauaniversoo' || !/^\d+$/.test(user_id)) return Response.json(verified);
    const response=await fetch('https://graph.instagram.com/'+user_id+'/media?fields=caption,media_type,permalink,timestamp&limit=20',{
      headers:{Authorization:'Bearer '+env.BRASA_INSTAGRAM_TOKEN},signal:AbortSignal.timeout(5000)
    });
    if (!response.ok) return Response.json(verified);
    const {data}=await response.json();
    const episode=Array.isArray(data)?fromMedia(data):null;
    if (!episode) return Response.json(verified);
    const result=Response.json(episode,{headers:{'Cache-Control':'public, max-age=900'}});
    context.waitUntil(caches.default.put(cacheKey,result.clone()));
    return result;
  } catch {
    return Response.json(verified);
  }
}
