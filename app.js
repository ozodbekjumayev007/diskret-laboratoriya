"use strict";
const {countP,countA,countC,gA,gC,fa,Cn,clean,uniq,take,countPerm,countPermNoAdjacent,countArr,countComb,countTerms,coef,gPerm,gPermNoAdjacent,gArr,gCmb,gMul}=Comb;
const $=(s,r=document)=>r.querySelector(s);
const LIM=1000,DL=500000;
let adv=false,runs={};
const sp3=x=>x.toString().replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0");
const sh=x=>{const s=x.toString();return s.length>30?s.slice(0,12)+"…("+s.length+" xonali)":s};
const fmtH=k=>k.map((e,i)=>e?`x<sub>${i+1}</sub>${e>1?`<sup>${e}</sup>`:""}`:"").join("")||"1";
const fmtT=k=>k.map((e,i)=>e?`x${i+1}${e>1?"^"+e:""}`:"").join(" ")||"1";

const TH={
perm:["Takrorli o‘rin almashtirish","Barcha belgilar ishlatiladi, ba’zilari takrorlanadi. Turli qatorlar soni:","P = n! / (n₁!·n₂!·…·nₖ!)","MAMA harflaridan 4!/(2!·2!) = 6 ta so‘z."],
arr:["Takrorli o‘rinlashtirish","n ta belgidan m ta joyni to‘ldirish, belgi qayta ishlatilishi mumkin va tartib muhim:","Āₙᵐ = nᵐ","3 ta raqamdan 2 xonali: 3² = 9."],
nperm:["Takrorsiz o‘rin almashtirish","n ta turli elementning faqat tartibi bilan farq qiladigan n ta elementli kombinatsiyalari:","Pₙ = n!","3 element: P₃ = 3! = 6."],
narr:["Takrorsiz o‘rinlashtirish","n ta elementdan m tadan tanlash; tarkibi yoki tartibi farq qilsa, kombinatsiyalar turlicha:","Aₙᵐ = n! / (n−m)!","A₅² = 5!/3! = 20."],
ncomb:["Takrorsiz guruhlash","n ta elementdan m tadan tanlash; tartib hisobga olinmaydi, faqat tarkib farq qiladi:","Cₙᵐ = n! / ((n−m)!·m!)","C₅² = 5!/(3!·2!) = 10."],
comb:["Takrorli guruhlash","n ta belgidan m tasini tanlash, tartib muhim emas, belgi qayta tanlanishi mumkin:","C̄ₙᵐ = C(n+m−1, m)","3 xil shirinlikdan 2 ta: C(4,2) = 6."]};
function build(id){
 const [t,d,f,ex]=TH[id],need=id!=="perm"&&id!=="nperm",p=$("#p-"+id);
 p.innerHTML=`<h2>${t}</h2><details><summary>Qisqa nazariya</summary><p>${d}</p><div class="fm">${f}</div><p><b>Misol:</b> ${ex}</p></details>
 <label for="i-${id}">Belgilar (raqam yoki harf)</label><input id="i-${id}" maxlength="150" autocomplete="off" placeholder="Masalan: MATEMATIKA">
 <div class="kb" role="group" aria-label="Belgilar tugmalari"></div>
 ${id==="perm"?`<label><input id="na-${id}" type="checkbox"> Bir xil belgilar yonma-yon turmasin</label>`:""}
 ${need?`<label for="m-${id}">m — nechtadan olinadi</label><input id="m-${id}" type="number" min="1" max="150" inputmode="numeric" value="3">`:""}
 <div class="ac"><button class="pr">Hisoblash</button><button class="sc">Tozalash</button></div>
 ${id[0]==="n"?`<p class="nt">Belgilar turli bo‘lishi shart: takrorlangan belgi xato hisoblanadi.</p>`:need?`<p class="nt">Kiritilgan har bir belgi alohida element hisoblanadi: n = belgilar soni.</p>`:""}
 <div class="out" aria-live="polite"></div>`;
 const kb=$(".kb",p),inp=$("#i-"+id);
 for(const c of "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"){const b=document.createElement("button");b.type="button";b.textContent=c;b.onclick=()=>{if(inp.value.length<150)inp.value+=c;inp.focus()};kb.append(b)}
 $(".pr",p).onclick=()=>run(id);$(".sc",p).onclick=()=>{inp.value="";$(".out",p).innerHTML="";delete runs[id]};
 inp.onkeydown=e=>{if(e.key==="Enter")run(id)};
}
function buildMulti(){
 $("#p-multi").innerHTML=`<h2>Ko‘phad formulasi</h2><details><summary>Qisqa nazariya</summary><p>(x₁+x₂+…+xₘ)ⁿ yoyilmasidagi har bir had koeffitsienti takrorli o‘rin almashtirishlar soniga teng:</p><div class="fm">(x₁+…+xₘ)ⁿ = Σ n!/(k₁!·…·kₘ!) · x₁^k₁·…·xₘ^kₘ, k₁+…+kₘ = n</div><p><b>Misol:</b> (a+b)² = 1·a² + 2·ab + 1·b².</p></details>
 <label for="mm">m — qo‘shiluvchilar soni (1–10)</label><input id="mm" type="number" min="1" max="10" inputmode="numeric" value="3">
 <label for="mn">n — daraja (0–50)</label><input id="mn" type="number" min="0" max="50" inputmode="numeric" value="3">
 <div class="ac"><button class="pr">Hisoblash</button><button class="sc">Tozalash</button></div><div class="out" aria-live="polite"></div>`;
 const p=$("#p-multi");$(".pr",p).onclick=()=>run("multi");$(".sc",p).onclick=()=>{$(".out",p).innerHTML="";delete runs.multi}
}
function out(id,{label,count,steps,mk,wide,line,fname}){
 const o=$("#p-"+id+" .out");
 const r=take(mk(),LIM),over=count>BigInt(DL);
 o.innerHTML=`<div class="cnt"><small>${label}</small><div class="big">${sp3(count)}</div></div>
 ${adv?`<ol class="sp">${steps.map(s=>`<li>${s}</li>`).join("")}</ol>`:""}
 <p class="nt">${r.more?`Holatlardan birinchi ${LIM} tasi ko‘rsatildi.`:`Barcha holatlar ko‘rsatildi.`}</p>
 <ol class="st${wide?" wd":""}">${r.o.map((x,i)=>`<li>${wide?line(x,adv):`<i>${i+1}</i>${x}`}</li>`).join("")}</ol>
 <button class="dlb">Fayl (.txt) qilib yuklab olish</button>${over?`<p class="nt dlb2">Faylga birinchi ${sp3(DL)} ta holat yoziladi.</p>`:""}`;
 $(".dlb",o).onclick=()=>{const L=[];let i=1;for(const x of mk()){if(i>DL)break;L.push(wide?fname(x):i+": "+x);i++}
  const u=URL.createObjectURL(new Blob([L.join("\n")],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download=id+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 runs[id]=()=>run(id);
}
const err=(id,m)=>{$("#p-"+id+" .out").innerHTML=`<p class="er" role="alert">${m}</p>`;delete runs[id]};
function run(id){
 if(id==="multi"){
  const m=+$("#mm").value,n=+$("#mn").value;
  if(!Number.isInteger(m)||m<1||m>10)return err(id,"m 1 dan 10 gacha butun son bo‘lishi kerak.");
  if(!Number.isInteger(n)||n<0||n>50)return err(id,"n 0 dan 50 gacha butun son bo‘lishi kerak.");
  const cnt=countTerms(m,n);
  return out(id,{label:`(x₁+…+x${m>1?"ₘ":"₁"})^${n} yoyilmasidagi hadlar soni`,count:cnt,wide:true,
   steps:[`Hadlar soni: C(n+m−1, m−1) = C(${n+m-1}, ${m-1}) = <b>${cnt}</b>.`,`Koeffitsient: n! / (k₁!·…·kₘ!), bunda k₁+…+kₘ = ${n}.`,`Tekshiruv: koeffitsientlar yig‘indisi mⁿ = ${m}^${n} = ${sh(BigInt(m)**BigInt(n))}.`],
   mk:()=>gMul(m,n),line:(k,a)=>`<b>${coef(k)}</b>${fmtH(k)}${a?`<small>${n}! / (${k.map(e=>e+"!").join("·")}) = ${sh(coef(k))}</small>`:""}`,fname:k=>coef(k)+"\t"+fmtT(k)});
 }
 const a=clean($("#i-"+id).value);
 if(!a.length)return err(id,"Belgilarni kiriting yoki tugmalardan tanlang.");
 if(id==="perm"){
  const n=a.length,mp=new Map();a.forEach(c=>mp.set(c,(mp.get(c)||0)+1));
  const g=[...mp].sort((x,y)=>x[0]<y[0]?-1:1);let den=1n;g.forEach(([,k])=>den*=fa(k));
  const noAdjacent=Boolean($("#na-perm")?.checked);
  const cnt=noAdjacent?countPermNoAdjacent(a):countPerm(a);
  const rep=g.filter(x=>x[1]>1).map(x=>x[1]+"!").join("·")||"1";
  const rule=noAdjacent?` Shart: bir xil belgilar yonma-yon turmaydi.`:"";
  return out(id,{label:noAdjacent?"Yonma-yon takrorlanmagan o‘rin almashtirishlar soni":"Barcha takrorli o‘rin almashtirishlar soni",count:cnt,
   steps:[`Elementlar soni: n = ${n}.`,`Takrorlanishlar: ${g.map(([c,k])=>`${c}×${k}`).join(", ")}.`,noAdjacent?`Formula/rekursiya: oldingi belgi bilan bir xil bo‘lmasin.`:`Formula: P = n! / (n₁!·n₂!·…·nₖ!).`,`Qo‘yamiz: ${noAdjacent?"cheklov qo‘llanildi":`${n}! / (${rep}) = ${sh(fa(n))} / ${sh(den)}`} = <b>${cnt}</b>.${rule}`],mk:()=>noAdjacent?gPermNoAdjacent(a):gPerm(a)});
 }
 if(id[0]==="n"){
  const dup=a.filter((c,i)=>a.indexOf(c)!==i);
  if(dup.length)return err(id,`Belgilar turli bo‘lishi kerak. Takrorlangan: ${uniq(dup).join(", ")}.`);
  const n=a.length;
  if(id==="nperm")return out(id,{label:"O‘rin almashtirishlar soni Pₙ",count:countP(n),steps:[`Elementlar soni: n = ${n}.`,"Formula: Pₙ = n!.",`Qo‘yamiz: ${n}! = <b>${fa(n)}</b>.`],mk:()=>gA(a,n)});
  const m=+$("#m-"+id).value;
  if(!Number.isInteger(m)||m<1||m>n)return err(id,`m 1 dan n gacha (n = ${n}) butun son bo‘lishi kerak.`);
  const hd=`Elementlar soni: n = ${n}, m = ${m}.`;
  if(id==="narr"){const c=countA(n,m);return out(id,{label:"O‘rinlashtirishlar soni Aₙᵐ",count:c,steps:[hd,"Formula: Aₙᵐ = n! / (n−m)!.",`Qo‘yamiz: ${n}! / ${n-m}! = ${sh(fa(n))} / ${sh(fa(n-m))} = <b>${c}</b>.`],mk:()=>gA(a,m)})}
  const c=countC(n,m);return out(id,{label:"Guruhlashlar soni Cₙᵐ",count:c,steps:[hd,"Formula: Cₙᵐ = n! / ((n−m)!·m!).",`Qo‘yamiz: ${n}! / (${n-m}!·${m}!) = ${sh(fa(n))} / ${sh(fa(n-m)*fa(m))} = <b>${c}</b>.`],mk:()=>gC(a,m)});
 }
 const u=a,n=a.length,m=+$("#m-"+id).value;
 if(!Number.isInteger(m)||m<1||m>150)return err(id,"m 1 dan 150 gacha butun son bo‘lishi kerak.");
 const hd=`Elementlar soni (kiritilgan belgilar): n = ${n}, m = ${m}.`;
 if(id==="arr"){const cnt=countArr(n,m);
  return out(id,{label:"Takrorli o‘rinlashtirishlar soni",count:cnt,steps:[hd,"Formula: Ā = nᵐ.",`Qo‘yamiz: ${n}^${m} = <b>${cnt}</b>.`],mk:()=>gArr(u,m)})}
 const cnt=countComb(n,m);
 out(id,{label:"Takrorli guruhlashlar soni",count:cnt,steps:[hd,"Formula: C̄ = C(n+m−1, m) = (n+m−1)! / (m!·(n−1)!).",`Qo‘yamiz: ${n+m-1}! / (${m}!·${n-1}!) = ${sh(fa(n+m-1))} / ${sh(fa(m)*fa(n-1))} = <b>${cnt}</b>.`],mk:()=>gCmb(u,m)});
}
["perm","arr","comb","nperm","narr","ncomb"].forEach(build);buildMulti();
function setMode(v){adv=v;$("#m0").setAttribute("aria-pressed",!v);$("#m1").setAttribute("aria-pressed",v);
 $("#mh").textContent=v?"Formulaga qo‘yib, qadamma-qadam hisob ko‘rsatiladi.":"Faqat yakuniy natija ko‘rsatiladi.";Object.values(runs).forEach(f=>f())}
$("#m0").onclick=()=>setMode(false);$("#m1").onclick=()=>setMode(true);setMode(false);
const names=["guide","perm","arr","comb","multi","nperm","narr","ncomb"];
let repeatMode=true;
function route(){let h=location.hash.slice(1);if(!names.includes(h))h="guide";
 names.forEach(n=>{$("#p-"+n).hidden=n!==h});
 if(["nperm","narr","ncomb"].includes(h))repeatMode=false;
 if(["perm","arr","comb","multi"].includes(h))repeatMode=true;
 $("#r0").setAttribute("aria-pressed",repeatMode);
 $("#r1").setAttribute("aria-pressed",!repeatMode);
 document.querySelectorAll("nav a").forEach(a=>a.toggleAttribute("aria-current",a.hash==="#"+h)||a.removeAttribute("aria-current"));
 document.querySelectorAll("nav a").forEach(a=>{if(a.hash==="#"+h)a.setAttribute("aria-current","page")})}
addEventListener("hashchange",route);route();
function setRepeatMode(repeated){
 repeatMode=repeated;
 $("#r0").setAttribute("aria-pressed",repeated);
 $("#r1").setAttribute("aria-pressed",!repeated);
 const h=location.hash.slice(1);
 const inRepeat=["perm","arr","comb","multi"].includes(h);
 const inNoRepeat=["nperm","narr","ncomb"].includes(h);
 if(repeated&&inNoRepeat){location.hash="perm"}
 else if(!repeated&&inRepeat){location.hash="nperm"}
}
$("#r0").onclick=()=>setRepeatMode(true);
$("#r1").onclick=()=>setRepeatMode(false);