export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const normalize=(x,y)=>{const l=Math.hypot(x,y)||1;return{x:x/l,y:y/l}};
export const project=(x,y,z=0)=>({x:(x-y)*16,y:(x+y)*8-z});

export class Actor {
  constructor(x,y,kind='hero',name=''){this.x=x;this.y=y;this.kind=kind;this.name=name;this.facing='south';this.walk=0;this.moving=false;this.interactive=false;this.radius=.28;}
}

export class IsoEngine {
  constructor(canvas,sceneProvider){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.sceneProvider=sceneProvider;this.player=new Actor(4,17);this.keys=new Set();this.last=0;this.onInteract=()=>{};this.onNearby=()=>{};this.onSceneChange=()=>{};this.bind();}
  bind(){
    window.addEventListener('keydown',e=>{const k=e.key.toLowerCase(),dialogOpen=!document.querySelector('#dialog-backdrop').hidden,typing=e.target.matches('input,textarea,select,[contenteditable="true"]');if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&!typing)e.preventDefault();if(dialogOpen||typing)return;this.keys.add(k);if(k==='e'||k==='enter')this.onInteract();});
    window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>this.keys.clear());
    document.querySelectorAll('[data-dir]').forEach(b=>{const k={up:'w',down:'s',left:'a',right:'d'}[b.dataset.dir];const down=e=>{e.preventDefault();this.keys.add(k)};const up=e=>{e.preventDefault();this.keys.delete(k)};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)});
  }
  setScene(scene,x,y){this.player.x=x;this.player.y=y;this.player.moving=false;this.keys.clear();this.onSceneChange(scene);}
  update(dt){if(!document.querySelector('#dialog-backdrop').hidden){this.keys.clear();this.player.moving=false;return;}const k=this.keys;let dx=(k.has('d')||k.has('arrowright')?1:0)-(k.has('a')||k.has('arrowleft')?1:0),dy=(k.has('s')||k.has('arrowdown')?1:0)-(k.has('w')||k.has('arrowup')?1:0);if(dx||dy){const m=normalize(dx,dy);dx=m.x;dy=m.y;this.player.facing=dx>.35?(dy<-.35?'northeast':dy>.35?'southeast':'east'):dx<-.35?(dy<-.35?'northwest':dy>.35?'southwest':'west'):dy>0?'south':'north';const speed=4.2*dt;let nx=this.player.x+dx*speed,ny=this.player.y+dy*speed;const scene=this.sceneProvider();if(!this.blocked(nx,this.player.y,scene))this.player.x=nx;if(!this.blocked(this.player.x,ny,scene))this.player.y=ny;this.player.walk+=dt*12;this.player.moving=true;}else this.player.moving=false;const scene=this.sceneProvider();const near=scene.objects.filter(o=>o.interactive&&o.actor&&distance(this.player,o)<o.range).sort((a,b)=>distance(this.player,a)-distance(this.player,b))[0]||null;this.onNearby(near);}
  blocked(x,y,scene){const [w,h]=scene.size;if(x<.65||y<.65||x>w-.65||y>h-.65)return true;if(scene.fountain&&Math.hypot(x-scene.fountain.x,y-scene.fountain.y)<3.15)return true;for(const o of scene.objects){if(o.kind==='npc'||o.kind==='counter'){if(Math.hypot(x-o.x,y-o.y)<.58)return true;}if(!o.solid)continue;if(o.kind==='tree'||o.kind==='conifer'||o.kind==='bush'||o.kind==='rock'){if(Math.hypot(x-o.x,y-o.y)<(o.radius||.65)+.24)return true;}else if(Math.abs(x-o.x)<(o.w||1)*.5+.24&&Math.abs(y-o.y)<(o.h||1)*.5+.24)return true;}return false;}
  start(render){const frame=t=>{const dt=Math.min(.04,(t-this.last)/1000||0);this.last=t;this.update(dt);render(t);requestAnimationFrame(frame)};requestAnimationFrame(frame);}
}
