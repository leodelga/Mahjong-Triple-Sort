(function (root) {
  'use strict';
  const clone = x => JSON.parse(JSON.stringify(x));
  const empty = () => [null, null, null];
  const count = a => a.filter(x => x !== null).length;
  const SIZE = 15, CENTER = 7;
  const INITIAL_COUNTS = [2,2,3,2,2,1,3,0,3,1,3,2,3,2,1];
  function random(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function shuffled(a, rng) {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function signature(board) {
    return board.map(s => s.active.filter(x => x !== null).sort((a,b) => a-b).join(',') + '/' + s.queue.length).join('|');
  }
  function reveal(s) { if (!count(s.active) && s.queue.length) s.active = s.queue.shift(); }
  function move(board, from, slot, to, destination) {
    if (from === to || !board[from] || !board[to] || slot < 0 || slot > 2) return null;
    const source = board[from], target = board[to], tile = source.active[slot];
    if (tile === null || tile === undefined) return null;
    const dest = destination === undefined ? target.active.indexOf(null) : destination;
    if (dest < 0 || dest > 2 || target.active[dest] !== null) return null;
    source.active[slot] = null; target.active[dest] = tile;
    const matched = target.active.every(x => x === tile);
    if (matched) target.active = empty();
    reveal(source); reveal(target);
    return { matched, tile };
  }
  function generate(seed) {
    const rng=random(seed), playable=Array.from({length:SIZE},(_,i)=>i).filter(i=>i!==CENTER);
    const stacks=Array.from({length:SIZE},()=>[]), plans=[];
    let total=0;
    const indices = n => Array.from({length:n},(_,i)=>i);
    function layer(counts) {
      const full=shuffled(playable.filter(i=>counts[i]===3),rng);
      const doubles=shuffled(playable.filter(i=>counts[i]===2),rng);
      const singles=shuffled(playable.filter(i=>counts[i]===1),rng);
      const types=shuffled(indices(16),rng);
      let ti=0;
      const take=n=>types.slice(ti,ti+=n);
      const put=(i,tiles)=>stacks[i].push(shuffled([...tiles,...Array(3-tiles.length).fill(null)],rng));
      const steps=[];
      const add=(from,to,tile)=>steps.push({from,to,tile});
      // Three full shelves with three distinct symbols.
      const [x,y,z]=full.splice(0,3), [a,b,c]=take(3);
      [x,y,z].forEach(i=>put(i,[a,b,c]));
      [x,y,z].forEach(i=>add(i,CENTER,a));
      add(x,y,c);add(y,x,b);add(z,x,b);add(z,y,c);
      total+=3;
      // Two full shelves form a two-symbol cycle.
      if(full.length){
        const [u,v]=full,[d,e]=take(2);
        put(u,[d,d,e]);put(v,[e,e,d]);
        add(u,CENTER,e);add(v,u,d);add(CENTER,v,e);total+=2;
      }
      // Three partially filled shelves containing two mixed symbols.
      const [j,k,l]=doubles.splice(0,3),[f,g]=take(2);
      [j,k,l].forEach(i=>put(i,[f,g]));
      add(j,CENTER,g);add(k,j,f);add(l,j,f);
      add(k,CENTER,g);add(l,CENTER,g);total+=2;
      if(doubles.length===3 && singles.length===3){
        // Mixed pairs and single tiles: gather each symbol independently.
        const [m,n,o]=doubles,[p,q,r]=singles,[h,i,v]=take(3);
        put(m,[h,i]);put(n,[i,v]);put(o,[v,h]);
        put(p,[h]);put(q,[i]);put(r,[v]);
        [m,o,p].forEach(s=>add(s,CENTER,h));
        [m,n,q].forEach(s=>add(s,CENTER,i));
        [n,o,r].forEach(s=>add(s,CENTER,v));total+=3;
      }else{
        // Final layer is shorter: two pair-and-single groups.
        doubles.forEach((s,i)=>{const [v]=take(1);put(s,[v,v]);put(singles[i],[v]);add(singles[i],s,v);total++;});
      }
      plans.push(steps);
    }
    layer(INITIAL_COUNTS);
    // All main layers have a mixture of 1, 2 and 3 tiles, with shuffled positions.
    for(let d=1;d<4;d++){
      const order=shuffled(playable,rng), counts=Array(SIZE).fill(0);
      order.forEach((i,j)=>counts[i]=j<5?3:j<11?2:1);
      layer(counts);
    }
    // A shorter final layer makes stack depths vary while maintaining one difficulty.
    const finalOrder=shuffled(playable,rng), last=Array(SIZE).fill(0);
    finalOrder.slice(0,10).forEach((i,j)=>last[i]=j<3?3:j<8?2:1);
    layer(last);
    const board=stacks.map(s=>({active:s.shift()||empty(),queue:s}));
    const check=clone(board), hints=new Map();
    for(const steps of plans) for(const {from,to,tile} of steps){
      const key=signature(check);
      if(hints.has(key)) throw new Error('Repeated generated solution state');
      hints.set(key,{from,to,tile});
      const result=move(check,from,check[from].active.indexOf(tile),to);
      if(!result)throw new Error('Invalid generated solution');
    }
    if(!check.every(s=>!count(s.active)&&!s.queue.length))throw new Error('Unsolved generated board');
    return {board,total,hints};
  }
  function hint(board, hints) {
    const exact = hints.get(signature(board));
    if (exact) return {...exact, exact:true};
    // Off the generated path, offer a useful legal move rather than claim certainty.
    let best = null;
    board.forEach((s,from)=>s.active.forEach((tile,slot)=>{
      if(tile===null) return;
      board.forEach((t,to)=>{
        if(from===to || count(t.active)===3) return;
        const same=t.active.filter(x=>x===tile).length;
        const pair=s.active.filter(x=>x===tile).length;
        if(same===2 && count(t.active)===2) { const p={from,to,tile,score:100}; if(!best||p.score>best.score) best=p; return; }
        if(count(s.active)===3 && pair===1 && new Set(s.active).size===2 && (count(t.active)===0 || same===count(t.active))) {
          const p={from,to,tile,score:20+same}; if(!best||p.score>best.score) best=p;
        } else if(same===1 && count(t.active)===1 && pair===1) {
          const p={from,to,tile,score:10}; if(!best||p.score>best.score) best=p;
        }
      });
    }));
    return best ? {...best,exact:false} : null;
  }
  const api = {clone, count, generate, move, signature, hint, SIZE, CENTER};
  if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.ShelfCore=api;
})(typeof window==='undefined'?globalThis:window);
