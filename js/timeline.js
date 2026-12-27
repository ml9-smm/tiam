'use strict';

// All positions are in story units, independent of the viewport's pixel size.
function createStoryTimeline(scenes, sequences, overlap, prepareScene){
  function stops(s){
    const n = s.cfg.photos?.length || 0;
    switch(s.type){
      case 'intro': return [0];
      case 'ending': return [1];
      case 'eyes': return [.78];
      case 'stack': return Array.from({length:n}, (_,k) => n === 1 ? .5 : .19 + .58 * k / (n - 1));
      case 'grow': return [.29, .70];
      case 'strip': return Array.from({length:n}, (_,k) => (k + .5) / n);
    }
    if(!sequences[s.type] || n < 2) return [.55];
    return Array.from({length:n}, (_,k) => {
      const start = k - (k > 0 ? overlap : 0);
      const end = k + 1 + (k < n - 1 ? overlap : 0);
      return (start + (end - start) * .6) / n;
    });
  }
  const anchors = scenes.flatMap(s => stops(s).map(p => s.start + s.span * p));

  // Scenes are chronological. Move the edges of the active range in either direction.
  const margin = .08;
  let first = 0, last = -1, live = [];
  function setLive(s, visible){
    if(visible) prepareScene(s);
    s.layer.classList.toggle('live', visible);
    s.layer.setAttribute('aria-hidden', String(!visible));
  }
  function update(u, now){
    let start = first;
    while(start > 0 && scenes[start - 1].end + margin >= u) start--;
    while(start + 1 < scenes.length && scenes[start].end + margin < u) start++;
    let end = start;
    while(end + 1 < scenes.length && scenes[end + 1].start - margin <= u) end++;
    if(start !== first || end !== last){
      for(let i = first; i <= last; i++) if(i < start || i > end) setLive(scenes[i], false);
      for(let i = start; i <= end; i++) if(i < first || i > last) setLive(scenes[i], true);
      first = start;
      last = end;
      live = scenes.slice(first, last + 1);
    }
    for(const s of live) s.update(Math.max(0, Math.min(1, (u - s.start) / s.span)), now);
  }

  // A stack or a pair stays on screen after its last photo arrives.
  const photoSlots = scenes.flatMap(s => (s.cfg.photos || []).map((key,k) => {
    const n = s.cfg.photos?.length || 0;
    const persistent = s.type === 'stack' || s.type === 'grow';
    const step = s.span / n;
    let at = s.start + Math.max(0, k - .28) * step;
    let until = Math.min(s.end, s.start + (k + 1.28) * step);
    if(s.type === 'stack'){
      at = s.start + (n > 1 ? .58 * k / (n - 1) : 0) * s.span;
    } else if(s.type === 'grow'){
      at = s.start + (k ? .30 : 0) * s.span;
    } else if(s.type === 'strip'){
      at = s.start + Math.max(0, k - .75) * step;
      until = Math.min(s.end, s.start + (k + 1.75) * step);
    }
    return {scene:s, index:k, at, until: persistent ? s.end : until};
  }));

  const ahead = 1.5, behind = .5, keep = 5, maxRequests = 2;
  const queue = [];
  let position = -Infinity, direction = 1, pending = 0;
  function farAway(slot){
    return slot.at > position + keep || slot.until < position - keep;
  }
  function pump(){
    while(pending < maxRequests && queue.length){
      const slot = queue.shift();
      prepareScene(slot.scene);
      const ph = slot.scene.photos[slot.index];
      pending++;
      ph._start(slot.priority, () => {
        pending--;
        if(farAway(slot)) ph._evict();
        pump();
      });
    }
  }
  function requestNear(u, force = false){
    if(!force && Math.abs(u - position) < .04) return;
    if(u !== position) direction = Math.sign(u - position);
    position = u;
    queue.length = 0;
    for(const slot of photoSlots){
      const ph = slot.scene.photos[slot.index];
      if(ph?._started){
        if(farAway(slot)) ph._evict();
        continue;
      }
      // Signed distance to the nearest visible edge, zero while on screen.
      const distance = (u < slot.at ? slot.at - u : u > slot.until ? slot.until - u : 0) * direction;
      const firstPhoto = slot === photoSlots[0] && u < slot.at;
      if(!firstPhoto && (distance > ahead || distance < -behind)) continue;
      slot.rank = distance < 0 ? ahead - distance : distance;
      slot.priority = firstPhoto || Math.abs(distance) <= .35 ? 'high' : 'low';
      queue.push(slot);
    }
    queue.sort((a,b) => a.rank - b.rank);
    pump();
  }

  return { anchors, update, requestNear, get live(){ return live; } };
}
