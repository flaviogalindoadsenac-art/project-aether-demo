(() => {
'use strict';
const $ = id => document.getElementById(id);
let appearance={name:'Viajante',class:'warrior',presentation:'masculine',hairStyle:'short',skin:'#bd8967',hair:'#30241f',eyes:'#6e9a82',armor:'#526477'};
let sceneRef=null,paused=true,moveInput={x:0,y:0};
const say=t=>$('message').textContent=t;
function colorPreview(){const a={skin:$('skin').value,hair:$('hair').value,armor:$('armor').value,hairStyle:$('hair-style').value};$('preview').querySelector('.preview-head').style.background=a.skin;$('preview').querySelector('.preview-hair').style.background=a.hair;$('preview').querySelector('.preview-body').style.background=a.armor;$('preview').querySelector('.preview-hair').style.height=a.hairStyle==='long'?'62px':a.hairStyle==='shaved'?'10px':'28px';}
['skin','hair','armor','hair-style'].forEach(id=>$(id).addEventListener('change',colorPreview));colorPreview();
class WorldScene extends Phaser.Scene{
 constructor(){super('World');this.enemies=[];this.player=null;this.joy={x:0,y:0};this.cooldown=0;this.auraTime=0;this.hp=100;this.xp=0;this.level=1;}
 preload(){this.load.spritesheet('player-ninja','./assets/ninja_blue.png',{frameWidth:16,frameHeight:16});for(let i=0;i<4;i++)this.load.image('big-zombie-'+i,'./assets/monsters/big_zombie_idle_anim_f'+i+'.png');}
 create(){this.anims.create({key:'big-zombie-idle',frames:[0,1,2,3].map(i=>({key:'big-zombie-'+i})),frameRate:6,repeat:-1});this.anims.create({key:'walk-down',frames:[0,4,8,12].map(frame=>({key:'player-ninja',frame})),frameRate:8,repeat:-1});this.anims.create({key:'walk-up',frames:[1,5,9,13].map(frame=>({key:'player-ninja',frame})),frameRate:8,repeat:-1});this.anims.create({key:'walk-left',frames:[2,6,10,14].map(frame=>({key:'player-ninja',frame})),frameRate:8,repeat:-1});this.anims.create({key:'walk-right',frames:[3,7,11,15].map(frame=>({key:'player-ninja',frame})),frameRate:8,repeat:-1});this.joy={x:0,y:0};moveInput={x:0,y:0};sceneRef=this;this.enemies=[];this.hp=100;this.xp=0;this.level=1;this.region=0;this.cameras.main.setBounds(0,0,2016,1360);this.drawWorld();this.player=this.makeActor(950,760,appearance,true);this.playerLabel=this.add.text(this.player.x,this.player.y-48,appearance.name||'Viajante',{fontFamily:'Arial',fontSize:'11px',color:'#f1dfb5',stroke:'#101820',strokeThickness:3}).setOrigin(.5).setDepth(this.player.y+2);this.cameras.main.startFollow(this.player,false,.18,.18);this.cameras.main.setZoom(Math.min(1.12,Math.max(.88,window.innerWidth/820)));[[720,620],[1200,660],[1120,930],[650,920],[1400,850]].forEach(p=>this.spawnEnemy(p[0],p[1]));this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,Q,E,P,ESC');this.moveTarget=null;this.input.on('pointerdown',pointer=>{if(pointer.wasTouch||pointer.button===0){this.moveTarget={x:pointer.worldX,y:pointer.worldY};}});this.input.keyboard.on('keydown-SPACE',()=>this.attack());this.input.keyboard.on('keydown-Q',()=>this.activateAura());this.input.keyboard.on('keydown-E',()=>this.tryPortal());this.input.keyboard.on('keydown-P',()=>togglePause());this.input.keyboard.on('keydown-ESC',()=>togglePause());}
 drawWorld(){
 const g=this.add.graphics();
 // Isometric ground: 20 x 22 diamond tiles, with a 96 x 64 projection.
 const palette=[0x303a35,0x343f38,0x39453c,0x2b3732,0x3c473c,0x303b36];
 for(let row=0;row<22;row++)for(let col=0;col<20;col++){
  const x=1008+(col-row)*48,y=8+(col+row)*32;
  const n=(col*17+row*29+col*row*3)%palette.length;
  g.fillStyle(palette[n],1);g.lineStyle(1,0x52604d,.34);g.beginPath();
  g.moveTo(x,y-32);g.lineTo(x+48,y);g.lineTo(x,y+32);g.lineTo(x-48,y);g.closePath();g.fillPath();g.strokePath();
 }
 // Worn stone road with irregular mossy edges.
 for(let i=0;i<13;i++){
  const x=560+i*58,y=270+i*28;
  g.fillStyle(i%2?0x5a5948:0x625d49,.42);g.fillEllipse(x,y,66,24);
  g.fillStyle(0x82906a,.24);g.fillEllipse(x-18,y-7,18,8);
 }
 // Broken columns rendered as isometric blocks with visible top and side faces.
 const pillar=(x,y,h=54)=>{
  g.fillStyle(0x111916,.45);g.fillEllipse(x,y+7,58,24);
  g.fillStyle(0x555e55,1);g.beginPath();g.moveTo(x-18,y-h);g.lineTo(x,y-h-10);g.lineTo(x+18,y-h);g.lineTo(x+18,y);g.lineTo(x,y+10);g.lineTo(x-18,y);g.closePath();g.fillPath();
  g.fillStyle(0x737b6d,1);g.beginPath();g.moveTo(x-18,y-h);g.lineTo(x,y-h-10);g.lineTo(x+18,y-h);g.lineTo(x,y-h+10);g.closePath();g.fillPath();
  g.fillStyle(0x343e38,1);g.beginPath();g.moveTo(x,y-h+10);g.lineTo(x+18,y-h);g.lineTo(x+18,y);g.lineTo(x,y+10);g.closePath();g.fillPath();
  g.fillStyle(0x8a8d78,1);g.fillRect(x-23,y-h-4,46,8);
 };
 [[350,500,58],[1450,310,66],[1650,700,48],[430,940,62],[690,1130,52],[1260,1060,58],[1770,490,54],[980,250,45]].forEach(p=>pillar(...p));
 // Fallen masonry and roots break up the repeated ground pattern.
 for(let i=0;i<24;i++){
  const x=180+(i*137)%1660,y=190+(i*211)%1020;
  g.fillStyle(0x17221e,.4);g.fillEllipse(x,y+7,32,13);
  g.fillStyle(i%3===0?0x7b806d:0x596354,.9);g.fillRoundedRect(x-12,y-7,24,12,3);
  g.fillStyle(0x9a987c,.55);g.fillRect(x-7,y-7,12,3);
 }
 // Portals have a stone threshold and a luminous inner ring.
 const portal=(x,y,color)=>{
  g.fillStyle(0x101714,.55);g.fillEllipse(x,y+12,92,30);
  g.fillStyle(0x4a5047,1);g.fillEllipse(x,y,70,112);
  g.fillStyle(0x92927b,1);g.fillEllipse(x,y-2,60,102);
  g.fillStyle(0x1b2928,1);g.fillEllipse(x,y-3,46,86);
  g.fillStyle(color,.24);g.fillEllipse(x,y-3,36,76);
  g.lineStyle(4,color,.9);g.strokeEllipse(x,y-3,62,104);
  g.lineStyle(2,0xd9e5c3,.7);g.strokeEllipse(x,y-3,48,88);
 };
 portal(1500,390,0x65a9c5);portal(520,980,0x9bba78);
 this.add.text(1500,455,'PORTAL ANTIGO',{fontFamily:'Arial',fontSize:'12px',color:'#c9e8f5',stroke:'#101820',strokeThickness:3}).setOrigin(.5);
 this.add.text(520,1045,'PORTAL DO VALE',{fontFamily:'Arial',fontSize:'12px',color:'#d9efc1',stroke:'#101820',strokeThickness:3}).setOrigin(.5);
 }
 makeActor(x,y,a,isPlayer){if(isPlayer){return this.add.sprite(x,y,'player-ninja',0).setScale(4).setOrigin(.5,.82);}const e=this.add.sprite(x,y,'big-zombie-0').setScale(2).setOrigin(.5,.82);e.setDepth(y);e.data={isPlayer:false,health:40,maxHealth:40,appearance:a};e.anims.play('big-zombie-idle');return e;}
 spawnEnemy(x,y){const e=this.makeActor(x,y,{skin:'#8caa8b',hair:'#28362f',armor:'#59443d',eyes:'#d2c36a',hairStyle:'shaved'},false);e.data.health=40;e.data.maxHealth=40;this.enemies.push(e);}
 update(time,delta){if(paused||!this.player)return;const dt=Math.min(delta,40)/1000,k=this.keys;let dx=(k.D.isDown||k.RIGHT.isDown?1:0)-(k.A.isDown||k.LEFT.isDown?1:0)+moveInput.x,dy=(k.S.isDown||k.DOWN.isDown?1:0)-(k.W.isDown||k.UP.isDown?1:0)+moveInput.y,len=Math.hypot(dx,dy);if(len<.08&&this.moveTarget){const tx=this.moveTarget.x-this.player.x,ty=this.moveTarget.y-this.player.y,td=Math.hypot(tx,ty);if(td<18)this.moveTarget=null;else{dx=tx/td;dy=ty/td;len=1;}}else if(len>.08)this.moveTarget=null;if(len>1){dx/=len;dy/=len;}this.player.x=Phaser.Math.Clamp(this.player.x+dx*210*dt,40,1970);this.player.y=Phaser.Math.Clamp(this.player.y+dy*210*dt,40,1320);this.player.setDepth(this.player.y);if(this.playerLabel)this.playerLabel.setPosition(this.player.x,this.player.y-48).setDepth(this.player.y+2);if(len>.08){const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');this.playerDirection=dir;this.player.anims.play('walk-'+dir,true);}else{this.player.anims.stop();const idleFrame=({down:0,up:1,left:2,right:3})[this.playerDirection||'down'];this.player.setFrame(idleFrame);}this.cooldown=Math.max(0,this.cooldown-delta);this.auraTime=Math.max(0,this.auraTime-delta);
 this.enemies.forEach(e=>{if(!e.active)return;const vx=this.player.x-e.x,vy=this.player.y-e.y,d=Math.hypot(vx,vy);if(d>42&&d<430){e.x+=vx/d*78*dt;e.y+=vy/d*78*dt;e.setDepth(e.y);}if(d<42&&Math.random()<dt*.7){this.hp=Math.max(0,this.hp-3);this.updateHud();if(this.hp<=0)say('Você foi derrotado.');}});
 if(this.auraTime>0&&Math.random()<.3){const fx=this.add.circle(this.player.x+Phaser.Math.Between(-38,38),this.player.y+Phaser.Math.Between(-35,25),Phaser.Math.Between(3,7),0x69c7e8,.8).setDepth(this.player.y+4);this.tweens.add({targets:fx,alpha:0,y:fx.y-24,duration:450,onComplete:()=>fx.destroy()});}this.updateHud();}
 updateHud(){$('level').textContent='NÍVEL '+this.level;$('hp').textContent='♥ '+this.hp+' / 100';$('xp').textContent='XP '+this.xp+' / '+(this.level*100);$('zone').textContent=this.region===0?'RUÍNAS ESQUECIDAS':'VALE SOMBRIO';}
 attack(){if(paused||!this.player||this.cooldown>0)return;this.cooldown=480;if(this.player&&this.player.setFrame){const dirFrame=({down:0,up:1,left:2,right:3})[this.playerDirection||'down'];this.player.anims.stop();this.player.setFrame(16+dirFrame);this.time.delayedCall(220,()=>{if(this.player&&this.player.active)this.player.setFrame(dirFrame);});}let target=null,best=112;this.enemies.forEach(e=>{if(!e.active)return;const d=Phaser.Math.Distance.Between(this.player.x,this.player.y,e.x,e.y);if(d<best){best=d;target=e;}});const slash=this.add.arc(this.player.x+20,this.player.y-8,34,-75,75,false,0xe4d09b,.8).setDepth(this.player.y+5);this.tweens.add({targets:slash,alpha:0,angle:40,duration:220,onComplete:()=>slash.destroy()});if(target){target.data.health-=22;target.setAlpha(.45);this.time.delayedCall(90,()=>target.active&&target.setAlpha(1));if(target.data.health<=0){const x=target.x,y=target.y;target.destroy();this.xp+=35;this.enemies=this.enemies.filter(e=>e!==target);this.add.circle(x,y,24,0x9bc6a3,.35);if(this.xp>=this.level*100){this.xp-=this.level*100;this.level++;this.hp=100;say('Nível aumentado!');}else say('Criatura derrotada. +35 XP.');this.spawnEnemy(Phaser.Math.Between(250,1650),Phaser.Math.Between(180,1200));}else say('Golpe acertou! Continue atacando.');}else say('Golpe no vazio. Aproxime-se de uma criatura.');this.updateHud();}
 activateAura(){if(paused||!this.player||this.auraTime>0)return;this.auraTime=4500;const ring=this.add.circle(this.player.x,this.player.y,14,0x61bde8,.25).setStrokeStyle(4,0x8adfff,.9).setDepth(this.player.y+6);this.tweens.add({targets:ring,scale:5,alpha:0,duration:500,onComplete:()=>ring.destroy()});this.enemies.forEach(e=>{if(e.active&&Phaser.Math.Distance.Between(this.player.x,this.player.y,e.x,e.y)<155){e.data.health-=12;if(e.data.health<=0){e.destroy();this.enemies=this.enemies.filter(v=>v!==e);this.xp+=20;}}});say('Aura desperta: pulso de energia experimental.');this.updateHud();}
 tryPortal(){if(!this.player)return;const nearRuins=Phaser.Math.Distance.Between(this.player.x,this.player.y,1500,390)<115;const nearVale=Phaser.Math.Distance.Between(this.player.x,this.player.y,520,980)<115;if(this.region===0&&nearRuins){this.region=1;this.player.setPosition(520,1145);this.cameras.main.flash(450,105,145,95);this.enemies.forEach(e=>e.destroy());this.enemies=[];[[360,850],[690,820],[780,1110],[350,1180],[850,980]].forEach(p=>this.spawnEnemy(p[0],p[1]));say('Você atravessou o Portal Antigo. O Vale Sombrio aguarda.');this.updateHud();return;}if(this.region===1&&nearVale){this.region=0;this.player.setPosition(1500,555);this.cameras.main.flash(450,90,145,175);this.enemies.forEach(e=>e.destroy());this.enemies=[];[[1320,610],[1650,620],[1410,850],[1250,900],[1740,850]].forEach(p=>this.spawnEnemy(p[0],p[1]));say('Você retornou às Ruínas Esquecidas.');this.updateHud();return;}say('Aproxime-se de um portal e pressione E para atravessar.');}
}
const game=new Phaser.Game({type:Phaser.AUTO,parent:'game-root',backgroundColor:'#202b2b',scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},render:{antialias:false,pixelArt:true,roundPixels:true},scene:[WorldScene]});
function togglePause(){paused=!paused;$('paused').classList.toggle('hidden',!paused);say(paused?'Jogo pausado.':'A exploração continua.');}
async function launchGame(fullscreen){
  if(fullscreen){
   try{
    const root=document.documentElement;
    if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
    else say('Tela cheia não disponível neste navegador. Você pode continuar normalmente.');
    if(document.fullscreenElement&&screen.orientation&&screen.orientation.lock){try{await screen.orientation.lock('landscape');}catch(_){}}
   }catch(_){say('O navegador não permitiu tela cheia. Continue no navegador ou use o menu do navegador.');}
  }
  $('welcome').classList.add('hidden');$('creator').classList.remove('hidden');
 }
 $('enter-fullscreen').addEventListener('click',()=>launchGame(true));
 $('continue-browser').addEventListener('click',()=>launchGame(false));
 $('pause').addEventListener('click',togglePause);$('resume').addEventListener('click',togglePause);$('back-creator').addEventListener('click',()=>{$('paused').classList.add('hidden');paused=true;$('creator').classList.remove('hidden');});
$('enter').addEventListener('click',()=>{appearance={name:$('char-name').value.trim()||'Viajante',class:$('class').value,presentation:$('presentation').value,hairStyle:$('hair-style').value,skin:$('skin').value,hair:$('hair').value,eyes:$('eyes').value,armor:$('armor').value};$('creator').classList.add('hidden');paused=false;if(sceneRef)sceneRef.scene.restart();say('Bem-vindo, '+appearance.name+'. Use WASD ou o controle virtual para explorar.');});
$('attack').addEventListener('pointerdown',e=>{e.preventDefault();sceneRef&&sceneRef.attack();});$('aura').addEventListener('pointerdown',e=>{e.preventDefault();sceneRef&&sceneRef.activateAura();});$('interact').addEventListener('pointerdown',e=>{e.preventDefault();sceneRef&&sceneRef.tryPortal();});
const joy=$('joystick'),stick=$('stick');let joyPointer=null,joyCenter={x:0,y:0};
 function setMove(x,y){moveInput={x,y};if(sceneRef){sceneRef.joy={x,y};}if(Math.hypot(x,y)>.08)say('Movendo personagem…');}
 function resetMove(){joyPointer=null;setMove(0,0);stick.style.transform='translate(0,0)';}
 function moveJoy(e){if(joyPointer===null||e.pointerId!==joyPointer)return;e.preventDefault();const r=joy.getBoundingClientRect(),limit=Math.min(r.width,r.height)*.34;let dx=(e.clientX-joyCenter.x)/limit,dy=(e.clientY-joyCenter.y)/limit,n=Math.hypot(dx,dy);if(n>1){dx/=n;dy/=n;}if(Math.hypot(dx,dy)<.10){dx=0;dy=0;}setMove(dx,dy);stick.style.transform='translate('+dx*limit*.72+'px,'+dy*limit*.72+'px)';}
 joy.addEventListener('pointerdown',e=>{if(e.target.closest('.dir'))return;e.preventDefault();joyPointer=e.pointerId;const r=joy.getBoundingClientRect();joyCenter={x:r.left+r.width/2,y:r.top+r.height/2};try{joy.setPointerCapture(joyPointer);}catch(_){}moveJoy(e);});
 joy.addEventListener('pointermove',moveJoy,{passive:false});window.addEventListener('pointermove',moveJoy,{passive:false});
 joy.addEventListener('pointerup',resetMove);joy.addEventListener('pointercancel',resetMove);joy.addEventListener('lostpointercapture',resetMove);
 document.querySelectorAll('.dir').forEach(btn=>{let activePointer=null;btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();activePointer=e.pointerId;try{btn.setPointerCapture(activePointer);}catch(_){}setMove(Number(btn.dataset.x),Number(btn.dataset.y));});const stop=e=>{if(activePointer===null||e.pointerId!==activePointer)return;activePointer=null;setMove(0,0);};btn.addEventListener('pointerup',stop);btn.addEventListener('pointercancel',stop);btn.addEventListener('lostpointercapture',stop);});
 window.addEventListener('pointerup',e=>{if(joyPointer===e.pointerId)resetMove();});window.addEventListener('pointercancel',e=>{if(joyPointer===e.pointerId)resetMove();});window.addEventListener('blur',resetMove);
 window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();});window.addEventListener('resize',()=>{if(sceneRef)sceneRef.cameras.main.setZoom(Math.min(1,Math.max(.78,window.innerWidth/1000)));});
})();