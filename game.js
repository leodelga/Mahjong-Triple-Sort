(() => {
  'use strict';
  const C=window.ShelfCore, $=id=>document.getElementById(id), boardEl=$('board'), KEY='mahjong-triple-sort-v1';
  // Original Mahjong-inspired motifs, drawn with bold, filled shapes.
  const RED='#ff5756', JADE='#3ee789', BLUE='#38ccfa', WHITE='#edfaf5', GOLD='#ffc33c';
  const grid9=[10,24,38].flatMap(y=>[10,24,38].map(x=>[x,y]));
  const ring=(x,y,r,c)=>'<g fill="none" stroke="'+c+'" stroke-width="3.4"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/><circle cx="'+x+'" cy="'+y+'" r="1.2" fill="'+c+'" stroke="none"/></g>';
  const dots=(positions,colors,r=4.8)=>positions.map(([x,y],i)=>ring(x,y,r,colors[i%colors.length])).join('');
  const bamboo=(x,y,c)=>'<path transform="translate('+x+' '+y+')" d="M-4.5 -5H4.5L3 -2.5V2.5L4.5 5H-4.5L-3 2.5V-2.5Z" fill="'+c+'" stroke="none"/>';
  const bams=(positions,colors)=>positions.map(([x,y],i)=>bamboo(x,y,colors[i%colors.length])).join('');
  const glyph=(char,color,size=39)=>'<text x="24" y="25" fill="'+color+'" stroke="none" text-anchor="middle" dominant-baseline="central" font-family="Noto Sans CJK SC, Microsoft YaHei, PingFang SC, sans-serif" font-weight="800" font-size="'+size+'">'+char+'</text>';
  function flower(color,center){
    const petals=Array.from({length:6},(_,i)=>'<ellipse cx="24" cy="12" rx="7.2" ry="11" transform="rotate('+(i*60)+' 24 24)" fill="'+color+'" stroke="#101719" stroke-width="1.3"/>').join('');
    const stamens=Array.from({length:6},(_,i)=>'<circle cx="24" cy="16" r="2" transform="rotate('+(i*60)+' 24 24)" fill="#fff2d5"/>').join('');
    return petals+'<circle cx="24" cy="24" r="7.7" fill="'+center+'" stroke="#fff4da" stroke-width="1.7"/>'+stamens+'<circle cx="24" cy="24" r="2" fill="#fff4da"/>';
  }
  const crown='<circle cx="24" cy="24" r="19" fill="#063e51" stroke="'+BLUE+'" stroke-width="3"/><path d="M12 17l6 5 6-7 6 7 6-5-3 15H15Z" fill="'+GOLD+'"/>';
  const frame='<rect x="7" y="5" width="34" height="38" rx="5" fill="none" stroke="'+WHITE+'" stroke-width="3"/><rect x="10" y="8" width="28" height="32" rx="3" fill="none" stroke="'+RED+'" stroke-width="2.7"/><path d="M10 14v-6h6m16 0h6v6m0 20v6h-6m-16 0h-6v-6" stroke="'+RED+'" stroke-width="4" fill="none"/>';
  const bird='<path d="M24 8C11 8 8 20 12 31l11 10 3-14 8-15Z" fill="'+BLUE+'" stroke="#13252b" stroke-width="1.4"/><circle cx="23" cy="10" r="7" fill="'+BLUE+'"/><path d="M27 9l8 3-8 3Z" fill="'+GOLD+'"/><circle cx="25" cy="9" r="1.5" fill="#172125"/><ellipse cx="23" cy="24" rx="8" ry="12" fill="'+RED+'" transform="rotate(-23 23 24)"/><path d="M9 35h29" stroke="'+BLUE+'" stroke-width="4"/>';
  const symbols=[
    ['Red dragon',glyph('中',RED)],
    ['Green dragon',glyph('發',JADE)],
    ['White dragon',frame],
    ['Golden crown',crown],
    ['Red blossom',flower('#f95969','#e92f4c')],
    ['Blue blossom',flower('#24a9ed','#1f51a1')],
    ['Gold blossom',flower('#ffc339','#e89322')],
    ['Nine circles',dots(grid9,[JADE,JADE,JADE,RED,RED,RED,BLUE,BLUE,BLUE])],
    ['Bird',bird],
    ['Green blossom',flower('#23b76c','#168957')],
    ['One character',glyph('一',WHITE)],
    ['Nine character',glyph('九',WHITE)],
    ['Nine bamboo',bams(grid9,[BLUE,RED,BLUE])],
    ['Three circles',dots([[10,10],[24,24],[38,38]],[JADE,RED,BLUE],6.4)],
    ['Six bamboo',bams([[15,10],[33,10],[15,24],[33,24],[15,38],[33,38]],[JADE,BLUE])],
    ['Five circles',dots([[12,12],[36,12],[24,24],[12,36],[36,36]],[BLUE,JADE,RED,JADE,BLUE],5.5)]
  ];
  const art=symbols.map(([,shape])=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg>');
  let saved, state, generated, selected=null, suggested=null, history=[], tick=null, lastTick=0, drag=null, suppressClick=0, moving=false;
  const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
  try{saved=JSON.parse(localStorage.getItem(KEY)||'null');}catch{}
  function newState(level=1,seed=randomSeed(),generator=2) {
    generated=C.generate(seed,generator);
    state={seed,level,generator,board:generated.board,moves:0,cleared:0,total:generated.total,elapsed:0};
    history=[];selected=null;suggested=null;lastTick=performance.now();
  }
  try{
    if(!saved?.state||!Array.isArray(saved.state.board)) throw 0;
    state=saved.state;
    if(!Number.isFinite(state.elapsed)||state.elapsed<0)state.elapsed=saved.prefs?.timed?Math.max(0,300-(state.seconds??300)):0;
    delete state.seconds;state.generator=state.generator===2?2:1;generated=C.generate(state.seed,state.generator);history=Array.isArray(saved.history)?saved.history:[];
    if(state.board.length!==generated.board.length||state.total!==generated.total) throw 0;
  }catch{newState();}
  function save(){accrueTime();try{localStorage.setItem(KEY,JSON.stringify({state,history}));}catch{}}
  const won=()=>state.cleared===state.total;
  function setStatus(message){$('status').textContent=message;}
  function formatTime(seconds){
    const sec=Math.max(0,Math.floor(seconds));
    return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  }
  function metric(){
    $('metric').textContent=state.moves;
    $('time-counter').textContent=formatTime(state.elapsed);
  }
  function render(){
    if(moving||drag?.visual)return;
    $('level').textContent=state.level; $('matches').textContent=`${state.cleared} / ${state.total}`; metric();
    const percentage=Math.round(state.cleared/state.total*100);
    $('progress-bar').style.width=percentage+'%';document.querySelector('.progress').setAttribute('aria-valuenow',percentage);
    const stop=won();
    boardEl.replaceChildren(...state.board.map((s,i)=>{
      const shelf=document.createElement('div');shelf.className='shelf'+(!C.count(s.active)&&!s.queue.length?' buffer':'')+(selected && selected.i!==i&&C.count(s.active)<3?' target':'')+(suggested?.to===i?' hint-dest':'');
      shelf.dataset.shelf=i;shelf.setAttribute('role','group');shelf.setAttribute('aria-label',`Shelf ${i+1}, ${C.count(s.active)} tiles, ${s.queue.length} layers below`);
      const rack=document.createElement('div');rack.className='rack';
      s.active.forEach((tile,j)=>{
        const btn=document.createElement('button');btn.type='button';btn.dataset.i=i;btn.dataset.j=j;
        btn.className='slot '+(tile===null?'empty':'tile')+(selected?.i===i&&selected?.j===j?' selected':'')+(suggested?.from===i&&suggested.tile===tile?' hint-source':'');
        btn.setAttribute('aria-label',`${tile===null?'Empty slot':symbols[tile][0]}, shelf ${i+1}, position ${j+1}`);
        if(tile!==null){btn.innerHTML=art[tile];btn.setAttribute('aria-pressed',String(selected?.i===i&&selected?.j===j));}
        btn.disabled=stop;rack.append(btn);
      });
      const preview=document.createElement('div');
      preview.className='preview'+(s.queue.length?'':' none');
      preview.setAttribute('aria-hidden','true');
      for(let col=0;col<3;col++){
        const stack=document.createElement('div');stack.className='stack';
        // Each visible edge represents an actual queued tile in this column.
        const layers=s.queue.map((row,d)=>({tile:row[col],d})).filter(x=>x.tile!==null);
        layers.forEach(({tile,d},index)=>{
          const piece=document.createElement('div');
          piece.className='stack-piece'+(d===0?' face':' back');
          piece.style.setProperty('--layer',index);piece.style.zIndex=String(layers.length-index);
          if(d===0)piece.innerHTML=art[tile];
          stack.append(piece);
        });
        preview.append(stack);
      }
      shelf.append(rack,preview);return shelf;
    }));
    $('undo').disabled=!history.length||won();$('hint').disabled=stop;$('next').hidden=!won();
    if(won())setStatus(`Level ${state.level} cleared in ${state.moves} moves!`);
  }
  function snapshot(){return {board:C.clone(state.board),moves:state.moves,cleared:state.cleared};}
  const slotEl=(i,j)=>boardEl.querySelector('[data-i="'+i+'"][data-j="'+j+'"]');
  const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function liftTile(source){
    const rect=source.getBoundingClientRect(), ghost=document.createElement('div');
    ghost.className='slot tile flying-tile';
    ghost.innerHTML=source.innerHTML;ghost.setAttribute('aria-hidden','true');
    Object.assign(ghost.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
    document.body.append(ghost);source.classList.add('tile-in-flight');
    return {source,ghost,rect,dx:0,dy:0};
  }
  function positionTile(visual,dx,dy){
    visual.dx=dx;visual.dy=dy;
    visual.ghost.style.transform='translate3d('+dx+'px,'+dy+'px,0)';
  }
  function removeTile(visual){
    if(!visual)return;
    visual.source.classList.remove('tile-in-flight');visual.ghost.remove();
  }
  function glideTile(visual,target,duration){
    const dx=target.left-visual.rect.left,dy=target.top-visual.rect.top;
    if(reducedMotion()||!visual.ghost.animate){positionTile(visual,dx,dy);return Promise.resolve();}
    const animation=visual.ghost.animate([
      {transform:'translate3d('+visual.dx+'px,'+visual.dy+'px,0)'},
      {transform:'translate3d('+dx+'px,'+dy+'px,0)'}
    ],{duration,easing:'cubic-bezier(.2,.75,.24,1)',fill:'forwards'});
    return animation.finished.catch(()=>{}).then(()=>{positionTile(visual,dx,dy);animation.cancel();});
  }
  function setMoving(value){
    moving=value;
    boardEl.classList.toggle('moving',value);
    if(value){['undo','hint','restart','next','new-game'].forEach(id=>{$(id).disabled=true;});}
    else{['restart','new-game','next'].forEach(id=>{$(id).disabled=false;});}
  }
  function doMove(from,slot,to,destination,visual=null){
    if(moving||won()||from===to)return false;
    const dest=destination===undefined?state.board[to]?.active.indexOf(null):destination;
    const source=slotEl(from,slot),target=slotEl(to,dest);
    if(!source||!target||!target.classList.contains('empty'))return false;
    const next=C.clone(state.board),result=C.move(next,from,slot,to,dest);
    if(!result)return false;
    const wasDragged=!!visual;
    const before=snapshot(),end=target.getBoundingClientRect();
    visual=visual||liftTile(source);setMoving(true);
    const current=visual.ghost.getBoundingClientRect();
    const distance=Math.hypot(end.left-current.left,end.top-current.top);
    const duration=wasDragged?Math.min(200,Math.max(100,distance*.55)):Math.min(380,Math.max(230,distance*.65));
    glideTile(visual,end,duration).then(()=>{
      // Hold the arriving tile briefly before a completed triple disappears.
      if(result.matched&&!reducedMotion())return new Promise(resolve=>setTimeout(resolve,100));
    }).then(()=>{
      removeTile(visual);
      state.board=next;history.push(before);if(history.length>250)history.shift();
      state.moves++;if(result.matched)state.cleared++;selected=null;suggested=null;
      setMoving(false);setStatus(result.matched?'Match cleared!':'Tap a tile, then an empty slot.');
      if(won())syncTimer();render();save();
    });
    return true;
  }
  function activate(i,j){
    if(moving||won())return;
    const tile=state.board[i].active[j];
    if(tile===null){if(selected&&selected.i!==i){doMove(selected.i,selected.j,i,j);}else setStatus('Choose a tile on another shelf first.');return;}
    if(selected?.i===i&&selected?.j===j){selected=null;setStatus('Tap a tile, then an empty slot.');}
    else{selected={i,j};suggested=null;setStatus('Choose a highlighted shelf with an empty slot.');}render();
  }
  boardEl.addEventListener('click',e=>{
    if(moving||performance.now()<suppressClick)return;
    const btn=e.target.closest('[data-i]');if(btn){activate(+btn.dataset.i,+btn.dataset.j);return;}
    const shelf=e.target.closest('[data-shelf]');if(shelf&&selected){const to=+shelf.dataset.shelf;if(!doMove(selected.i,selected.j,to))setStatus('That shelf has no available slot.');}
  });
  boardEl.addEventListener('pointerdown',e=>{
    const btn=e.target.closest('.tile');
    if(!moving&&btn&&!btn.disabled&&e.isPrimary&&e.button===0){
      drag={i:+btn.dataset.i,j:+btn.dataset.j,x:e.clientX,y:e.clientY,id:e.pointerId,source:btn,visual:null};
      try{btn.setPointerCapture(e.pointerId);}catch{}
    }
  });
  document.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||moving)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.visual&&Math.hypot(dx,dy)<6)return;
    if(!drag.visual)drag.visual=liftTile(drag.source);
    positionTile(drag.visual,dx,dy);
  });
  function returnDrag(d,message){
    if(!d?.visual)return;
    setMoving(true);
    glideTile(d.visual,d.visual.rect,150).then(()=>{
      removeTile(d.visual);setMoving(false);if(message)setStatus(message);render();
    });
  }
  document.addEventListener('pointercancel',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;returnDrag(d); 
  });
  document.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;if(!d.visual)return;
    suppressClick=performance.now()+120;
    positionTile(d.visual,e.clientX-d.x,e.clientY-d.y);
    const target=document.elementFromPoint(e.clientX,e.clientY),shelf=target?.closest('[data-shelf]');
    const btn=target?.closest('.empty'),to=shelf?+shelf.dataset.shelf:-1;
    if(!shelf||!doMove(d.i,d.j,to,btn?+btn.dataset.j:undefined,d.visual))returnDrag(d,'Drop onto another shelf with an empty slot.');
  });
  window.addEventListener('blur',()=>{if(drag){const d=drag;drag=null;returnDrag(d);}});
  $('undo').addEventListener('click',()=>{if(moving||!history.length)return;Object.assign(state,history.pop());selected=null;suggested=null;setStatus('Last move undone.');render();save();});
  $('hint').addEventListener('click',()=>{
    if(moving)return;
    suggested=C.hint(state.board,generated.hints);selected=null;
    if(suggested){const j=state.board[suggested.from].active.indexOf(suggested.tile);selected={i:suggested.from,j};setStatus(`Move ${symbols[suggested.tile][0]} to the gold-outlined shelf${suggested.exact?'.':' (suggestion).'}`);}
    else setStatus('No useful move found. Try undoing earlier moves.');render();
  });
  let confirmAction=null;
  function confirm(title,message,action){
    $('confirm-title').textContent=title;$('confirm-message').textContent=message;
    confirmAction=action;$('confirm-dialog').returnValue='';$('confirm-dialog').showModal();syncTimer();save();
  }
  $('confirm-dialog').addEventListener('close',()=>{
    if($('confirm-dialog').returnValue==='yes')confirmAction?.();
    confirmAction=null;syncTimer();save();
  });
  function begin(level,seed,generator=2){
    stopClock();newState(level,seed,generator);setStatus('Tap a tile, then an empty slot on another shelf.');
    render();syncTimer();save();
  }
  $('restart').addEventListener('click',()=>confirm('Restart level?','Your current moves and time will be reset.',()=>begin(state.level,state.seed,state.generator)));
  $('next').addEventListener('click',()=>begin(state.level+1));
  $('new-game').addEventListener('click',()=>confirm('Start a new game?','Your current puzzle and its undo history will be replaced.',()=>begin(1)));
  function accrueTime(){
    if(tick===null)return;
    const now=performance.now();state.elapsed+=Math.max(0,now-lastTick)/1000;lastTick=now;
  }
  function stopClock(){
    accrueTime();if(tick!==null)clearInterval(tick);tick=null;metric();
  }
  function syncTimer(){
    stopClock();
    if(document.hidden||won()||$('confirm-dialog').open)return;
    lastTick=performance.now();
    tick=setInterval(()=>{accrueTime();metric();},1000);
  }
  document.addEventListener('visibilitychange',()=>{syncTimer();save();if(!document.hidden)render();});
  window.addEventListener('pagehide',()=>{stopClock();save();});
  window.addEventListener('pageshow',syncTimer);
  if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offline').textContent='Offline ready';}).catch(()=>{$('offline').textContent='Offline cache unavailable';});
  else $('offline').textContent='Local play · install requires HTTPS';
  render();syncTimer();save();
})();
