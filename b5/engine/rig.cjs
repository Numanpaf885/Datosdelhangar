'use strict';
/* El Técnico presenter rig (original Datos del Hangar character): head SVG + stick body + orange gloves. */
const fs=require('fs'),path=require('path');
const ink='#1E1C1A',orange='#F28C28';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,u)=>a+(b-a)*u;
const P=(d,color=ink,width=7,attrs='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
function load(rigPath){
 const src=fs.readFileSync(rigPath,'utf8');
 const defs=src.match(/<defs>([\s\S]*?)<\/defs>/)[1];
 const rawHead=src.slice(src.indexOf('<g id="head"'),src.indexOf('    <!-- Foreground hands')).trim();
 return {defs,rawHead};
}
function mouth(a,round=false){
 if(a<.09)return P('M604 478Q638 494 672 477',ink,6);
 if(round)return `<ellipse cx="638" cy="486" rx="${13+11*a}" ry="${8+22*a}" fill="#311D22" stroke="${ink}" stroke-width="5.5"/>`;
 const b=490+a*30;
 return `<path d="M596 476Q636 ${467-a*4} 678 475Q670 ${b+5} 637 ${b}Q605 ${b+3} 596 476Z" fill="#311D22" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/><path d="M603 477Q637 ${471-a*3} 671 476L664 485Q637 491 609 485Z" fill="#FFF9E9"/>${P(`M619 ${b-6}Q637 ${b-14} 655 ${b-6}`,'#DC776E',6)}`;
}
function hand(x,y,r=0,scale=1,open=false){
 const shape=open==='point'?'M-29 21L-36 3Q-40-6-33-10Q-27-12-22-4L-23-56Q-24-68-14-68Q-5-67-5-55L-3-18Q6-27 14-16Q22-24 29-12Q40-15 42-2L39 13Q32 30 11 30Z':(open===true||open==='palm')?'M-22 20Q-33 5-31-12L-29-43Q-28-54-20-53Q-12-52-12-41L-11-23L-9-58Q-8-69 1-68Q10-66 10-56L11-25L17-52Q20-63 28-60Q36-57 33-47L27-17L38-36Q44-45 51-39Q57-33 50-23L31 13Q25 28 7 30Z':'M-26 3Q-26-13-13-19L9-22Q20-23 23-14L27 4Q26 18 12 22L-11 24Q-24 21-26 3Z';
 return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${scale})" fill="${orange}" stroke="${ink}" stroke-width="5" stroke-linejoin="round">`+
 `<path d="${shape}"/>${P('M-12-15L-10 4M0-18L2 1M12-17L14-1M-20 8Q-5 13 7 11',ink,2.6)}</g>`;
}
/* Legs: standing = curve control c + foot f (the original drawing at sit=0, lift=0); seated = knee ks on
 * the curve + foot fs (front view: knees out to the sides, shins down). lift raises a foot for walking. */
const HIP=[679,788],LEGS={
 L:{d:-1,c:[628,832],f:[592,902],ks:[574,806],fs:[579,930],toe:[-41,18],shoe:'M-11 -8Q9 -1 9 12L-27 36Q-49 47 -65 33Q-69 20 -50 14Z'},
 R:{d:1,c:[727,825],f:[767,891],ks:[784,806],fs:[779,930],toe:[51,19],shoe:'M-3 -8Q-17 7 -7 24L34 42Q62 53 76 38Q80 25 55 18Z'}};
function leg(g,legs,lift,sit){
 const r=v=>Math.round(v*10)/10;
 const fS=[g.f[0]+g.d*legs*20,g.f[1]-lift],cS=[g.c[0]+g.d*(legs*15+lift*.5),g.c[1]-lift*.5];
 const cSit=[2*g.ks[0]-(HIP[0]+g.fs[0])/2,2*g.ks[1]-(HIP[1]+g.fs[1])/2];
 const f=[mix(fS[0],g.fs[0],sit),mix(fS[1],g.fs[1],sit)],c=[mix(cS[0],cSit[0],sit),mix(cS[1],cSit[1],sit)];
 return {d:`M${HIP[0]} ${HIP[1]}Q${r(c[0])} ${r(c[1])} ${r(f[0])} ${r(f[1])}L${r(f[0]+g.toe[0])} ${r(f[1]+g.toe[1])}`,
  shoe:`<path transform="translate(${r(f[0])} ${r(f[1])})" d="${g.shoe}"/>`};
}
function makeRig(rigPath){
 const {defs,rawHead}=load(rigPath);
 return function rig(id,{x,y,s=1,tilt=0,amp=0,round=false,blink=0,left=[535,760],right=[780,765],leftStyle='fist',rightStyle='fist',leftRotation=-8,rightRotation=8,legs=.15,liftL=0,liftR=0,sit=0}={}){
  let head=rawHead.replace('rotate(-7 635 355)',`rotate(${-7+tilt} 635 355)`);
  const ey=1-.88*blink;
  head=head.replace('id="eye-left"',`id="eye-left" transform="translate(531 358) scale(1 ${ey}) translate(-531 -358)"`)
   .replace('id="eye-right"',`id="eye-right" transform="translate(741 348) scale(1 ${ey}) translate(-741 -348)"`);
  head=head.replace(/\s*<\/g>\s*$/,`${mouth(amp,round)}</g>`);
  let body=P('M661 555Q649 661 679 788',ink,14)+P(`M658 620Q${mix(658,left[0],.65)-35} ${mix(620,left[1],.6)} ${left[0]} ${left[1]}`,ink,14)+P(`M658 625Q${mix(658,right[0],.55)+20} ${mix(625,right[1],.5)+30} ${right[0]} ${right[1]}`,ink,14);
  const L=leg(LEGS.L,legs,liftL,sit),R=leg(LEGS.R,legs,liftR,sit);
  body+=P(L.d+R.d,ink,14)+`<g fill="${orange}" stroke="${ink}" stroke-width="6">${L.shoe}${R.shoe}</g>`;
  let inner=body+head+hand(...left,leftRotation,1,leftStyle)+hand(...right,rightRotation,1,rightStyle);
  inner=(`<defs>${defs}</defs><g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`).replace(/head-silhouette/g,`sil-${id}`).replace(/mask-clip/g,`clip-${id}`);
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(-638 -355)">${inner}</g>`;
 };
}
module.exports={makeRig,hand,mouth};
