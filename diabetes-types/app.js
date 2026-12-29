"use strict";
const data=[
{title:"Type 1 diabetes",tag:"AUTOIMMUNE DIABETES",summary:"The immune system damages the insulin-producing beta cells in the pancreas. Type 1 can develop at any age.",production:"As beta cells are lost, the body makes little or no insulin.",response:"Insulin helps glucose enter cells for energy. Insulin resistance can also occur in a person with type 1.",care:"Insulin treatment, glucose monitoring, education, and ongoing support.",source:"https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-1-diabetes"},
{title:"Type 2 diabetes",tag:"INSULIN RESISTANCE & INSULIN SUPPLY",summary:"The body has trouble using insulin effectively, and insulin production becomes insufficient for its needs.",production:"The pancreas may initially make more insulin to compensate. Its ability to keep up can decline over time.",response:"Muscle, fat, and liver cells respond less effectively to insulin. Genetics and many other influences contribute.",care:"Individualized support with food, activity, medications, and sometimes insulin.",source:"https://www.niddk.nih.gov/health-information/diabetes/overview/symptoms-causes"},
{title:"LADA",tag:"SLOWER-PROGRESSING AUTOIMMUNE DIABETES",summary:"Latent autoimmune diabetes in adults is a form of autoimmune diabetes. “Type 1.5” is a nickname.",production:"Autoimmune loss of beta cells progresses more slowly. Some insulin production remains initially and decreases over time.",response:"Early features can resemble type 2, which can lead to misclassification. Insulin resistance may also coexist.",care:"Monitoring and individualized treatment as insulin production changes. Insulin is eventually needed.",source:"https://www.diabetes.org.uk/about-diabetes/other-types-of-diabetes/latent-autoimmune-diabetes"}
];
const descriptions=[
["Carbohydrates from the meal are broken down into glucose and enter the bloodstream.","With very little endogenous insulin available in this schematic, glucose has less help entering cells.","Prescribed insulin supplies the hormone the body needs. Real-world glucose depends on treatment and many other factors."],
["Carbohydrates from the meal are broken down into glucose and enter the bloodstream.","The pancreas releases insulin, but cells respond less effectively. Insulin supply may also fall short.","Care addresses the person’s insulin response, insulin supply, and individual needs. Treatment varies."],
["Carbohydrates from the meal are broken down into glucose and enter the bloodstream.","Some insulin is still produced in this early-LADA example, while autoimmune beta-cell loss continues over time.","As insulin production declines, treatment needs change. Insulin becomes necessary. The timeline varies between people."]
];
const questions=[
["Type 1 diabetes can begin in adulthood.",true,"Type 1 can develop at any age. LADA is a slower-progressing presentation in adults."],
["Using insulin means a person must have type 1 diabetes.",false,"People with type 2 may also need insulin. Treatment alone does not identify the type."],
["LADA is caused by autoimmune damage to beta cells.",true,"LADA involves autoimmune loss of insulin-producing cells."],
["You can tell someone’s diabetes type by looking at their body.",false,"Body size alone cannot establish diabetes type. Medical assessment and appropriate tests matter."]
];
const el=id=>document.getElementById(id);
let active=0,step=0,q=0,timer=null;
function stop(){clearInterval(timer);timer=null;el("play").textContent="Play meal sequence";}
function update(){
 const d=data[active];for(const id of ["title","tag","summary","production","response","care"])el(id).textContent=d[id];
 el("source").href=d.source;el("stepText").textContent=descriptions[active][step];
 [...el("types").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===active)));
 [...el("steps").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===step)));
}
data.forEach((d,i)=>{const b=document.createElement("button");b.textContent=d.title;b.onclick=()=>{active=i;step=0;stop();update();};el("types").append(b);});
["Glucose arrives","Insulin & cells","Care & context"].forEach((name,i)=>{const b=document.createElement("button");b.textContent=name;b.onclick=()=>{stop();step=i;update();};el("steps").append(b);});
el("play").onclick=()=>{if(timer){stop();return;}step=0;update();el("play").textContent="Pause sequence";timer=setInterval(()=>{step++;update();if(step===2)stop();},2200);};
function showQuestion(){el("question").textContent=questions[q][0];el("answer").textContent="Choose myth or fact to reveal the explanation.";}
function answer(choice){el("answer").textContent=(choice===questions[q][1]?"Correct. ":"The answer is "+(questions[q][1]?"fact. ":"myth. "))+questions[q][2];}
el("myth").onclick=()=>answer(false);el("fact").onclick=()=>answer(true);el("next").onclick=()=>{q=(q+1)%questions.length;showQuestion();};
update();showQuestion();
try{
 const T=THREE,view=el("viewport"),scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,100);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));view.prepend(renderer.domElement);
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute("aria-label","Rotatable schematic pancreas and body cell. Arrow keys rotate.");
 scene.add(new T.HemisphereLight(0xffffff,0x5a7566,2.4));const light=new T.DirectionalLight(0xffffff,3);light.position.set(2,5,5);scene.add(light);
 const root=new T.Group();scene.add(root);
 function sphere(x,y,z,size,color){const m=new T.Mesh(new T.SphereGeometry(size,24,16),new T.MeshStandardMaterial({color,roughness:.6}));m.position.set(x,y,z);root.add(m);return m;}
 for(let i=0;i<12;i++){const l=sphere(-2+i*.12,Math.sin(i*.4)*.12,Math.cos(i)*.08,.28-i*.009,0xda927f);l.scale.y=.65;}
 const beta=[];for(let i=0;i<6;i++)beta.push(sphere(-1.95+i*.19,.03,.24,.065,0x2a8b60));
 const cell=sphere(1.55,0,0,.68,0x7eb9d0);sphere(1.55,0,.57,.22,0x32697f);
 const glucose=Array.from({length:12},()=>sphere(0,0,0,.075,0xe8aa34));
 const insulin=Array.from({length:8},()=>sphere(0,0,0,.047,0x238859));
 const immune=Array.from({length:4},()=>sphere(0,0,0,.09,0xae65bb));
 let yaw=.1,pitch=.2,distance=7,down=null;
 const canvas=renderer.domElement;
 canvas.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!down)return;yaw+=(e.clientX-down[0])*.008;pitch=T.MathUtils.clamp(pitch+(e.clientY-down[1])*.006,-.8,.8);down=[e.clientX,e.clientY];});
 ["pointerup","pointercancel"].forEach(name=>canvas.addEventListener(name,()=>{down=null;}));
 canvas.addEventListener("wheel",e=>{e.preventDefault();distance=T.MathUtils.clamp(distance*Math.exp(e.deltaY*.001),3,12);},{passive:false});
 canvas.addEventListener("keydown",e=>{if(!e.key.startsWith("Arrow"))return;e.preventDefault();yaw+=e.key==="ArrowRight"?.12:e.key==="ArrowLeft"?-.12:0;pitch=T.MathUtils.clamp(pitch+(e.key==="ArrowUp"?.1:e.key==="ArrowDown"?-.1:0),-.8,.8);});
 el("reset").onclick=()=>{yaw=.1;pitch=.2;distance=7;cameraOffset=0;};
 let cameraOffset=0;
 el("pancreas").onclick=()=>{cameraOffset=-1.4;distance=4.4;};
 el("cell").onclick=()=>{cameraOffset=1.4;distance=4.4;};
 new ResizeObserver(()=>{camera.aspect=view.clientWidth/view.clientHeight;camera.updateProjectionMatrix();renderer.setSize(view.clientWidth,view.clientHeight);}).observe(view);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 renderer.setAnimationLoop(ms=>{
  const t=reduced.matches?0:ms*.0002;
  root.rotation.set(pitch,yaw,0);
  const fit=Math.max(1,1.25/camera.aspect);camera.position.set(cameraOffset,1,distance*fit);camera.lookAt(cameraOffset,0,0);
  beta.forEach((b,i)=>{b.material.color.set(active===0?0x8b8790:active===2&&i>2?0x8b8790:0x2a8b60);});
  immune.forEach((m,i)=>{m.visible=active!==1;m.position.set(-1.45+Math.cos(t*3+i)*.68,Math.sin(t*3+i)*.43,.3);});
  insulin.forEach((m,i)=>{m.visible=step===1&&i<(active===0?0:active===1?8:3);m.position.set(-.8+((t+i/8)%1)*2.2,.25+Math.sin(i)*.18,.25);});
  glucose.forEach((m,i)=>{const phase=(t+i/12)%1;m.visible=step!==2;m.position.set(step===0?-1+phase*2.3:active===1?phase*1.2:active===0?phase*.8:phase*1.5,-.6+Math.sin(i*2)*.22,.35+Math.cos(i)*.15);});
  cell.material.color.set(active===1?0x7997bc:0x7eb9d0);
  renderer.render(scene,camera);
 });
}catch(error){el("error").hidden=false;console.error(error);}
