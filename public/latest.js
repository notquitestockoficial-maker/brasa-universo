(() => {
  fetch('/api/ultimo-episodio').then(response=>response.ok?response.json():null).then(episode=>{
    if (!episode) return;
    document.querySelector('#hook-label').textContent=episode.label;
    document.querySelector('#hook-title').textContent=episode.hook;
    document.querySelector('#hook-link').href=episode.link;
  }).catch(()=>{});
})();
