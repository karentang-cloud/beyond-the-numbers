"use strict";
const factors = Array.from({length:7},()=>[]);
window.beyondState={factor:4};
const events=[
[0,"7:00 AM","A morning together","The friends get ready for a full day on campus.",4,"Maya checks her CGM trend and brings her supplies. Her glucose reflects overnight insulin delivery and other influences.","Paige’s body adjusts insulin secretion as her overnight and morning needs change.","Morning glucose can vary for both friends."],
[2,"8:00 AM","Breakfast before class","They sit down to the same breakfast.",0,"Carbohydrates enter Maya’s bloodstream while her prescribed meal insulin takes effect. Timing and absorption can shape the rise.","Paige’s pancreas responds to rising glucose by releasing insulin.","Both traces rise after breakfast in this fictional day."],
[8,"11:00 AM","A busy lecture morning","There are notes to take, questions to answer, and a quiz coming up.",3,"Maya balances class with checking trends. Stress and insulin already acting in her body may influence her readings.","Paige also experiences stress. Her own insulin regulation continues in the background.","Stress responses vary. The curves show one possible day."],
[12,"1:00 PM","Lunch on the quad","The friends finally take a lunch break.",0,"Maya considers her glucose trend and meal plan, then follows her established insulin routine.","Paige’s insulin release adjusts as nutrients from lunch are absorbed.","Similar food does not guarantee identical glucose patterns."],
[20,"5:00 PM","A walk across campus","They head out for a walk after class.",2,"Activity can lower glucose during and afterward. Maya follows her personal activity plan and keeps an eye on her trend.","Paige’s muscles also use glucose, while her body adjusts hormone and insulin release.","Activity affects both bodies. Maya also has insulin from treatment continuing to act."],
[24,"7:00 PM","Dinner and catching up","They share dinner and talk about their day.",0,"Maya’s dinner routine includes diabetes decisions alongside the conversation.","Paige’s pancreas continues responding to the meal.","This evening includes overlapping readings. T1D does not mean glucose is always higher."],
[32,"11:00 PM","Time to wind down","The friends prepare for tomorrow.",4,"Maya checks her trend and follows her overnight care plan. The work of T1D continues after class ends.","Paige’s glucose regulation continues during sleep.","The graph captures numbers. Their routines reveal more of the story."]
];
const maya=[122,125,130,158,182,172,151,135,126,133,147,158,151,175,196,183,161,143,134,127,120,109,97,105,118,145,168,157,139,127,119,116,120];
const paige=[91,93,96,118,137,124,105,94,92,95,101,104,99,122,140,126,108,97,95,94,92,87,83,100,118,136,144,130,112,102,96,92,91];
const slider=document.getElementById("timeline");
let currentEvent=-1,playback=null;
function timeAt(i){const total=420+i*30,h=Math.floor(total/60);return (h%12||12)+":"+(total%60?"30":"00")+" "+(h>=12?"PM":"AM");}
function render(){
 const sample=Number(slider.value);
 const index=events.reduce((found,event,i)=>sample>=event[0]?i:found,0);
 if(index!==currentEvent){
  currentEvent=index;
  const [,time,title,text,factor,m,p,common]=events[index];
  for(const [id,value] of Object.entries({time,eventTitle:title,eventText:text,mayaText:m,paigeText:p,common,sceneCaption:time+" · "+title}))document.getElementById(id).textContent=value;
  window.beyondState.factor=factor;
  [...document.getElementById("moments").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
 }
 document.getElementById("mayaNumber").textContent=maya[sample];
 document.getElementById("paigeNumber").textContent=paige[sample];
 document.getElementById("clock").textContent=timeAt(sample);
 const canvas=document.getElementById("graph"),w=canvas.clientWidth,r=window.devicePixelRatio||1;
 if(!w)return;
 canvas.width=w*r;canvas.height=280*r;
 const ctx=canvas.getContext("2d");ctx.scale(r,r);
 const x=i=>42+(w-65)*i/32,y=v=>237-(v-50)/180*215;
 ctx.font="12px system-ui";
 [70,100,140,180,220].forEach(v=>{ctx.strokeStyle="#dbe3dd";ctx.beginPath();ctx.moveTo(42,y(v));ctx.lineTo(w-20,y(v));ctx.stroke();ctx.fillStyle="#40584e";ctx.fillText(v,8,y(v)+4);});
 for(const [values,color]of [[maya,"#236642"],[paige,"#784da2"]]){
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();
  values.slice(0,sample+1).forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x(sample),y(values[sample]),5,0,Math.PI*2);ctx.fill();
 }
 ctx.fillStyle="#40584e";ctx.fillText("7 AM",42,264);ctx.fillText("3 PM",x(16)-15,264);ctx.fillText("11 PM",w-56,264);
 canvas.setAttribute("aria-label",timeAt(sample)+": Maya "+maya[sample]+", Paige "+paige[sample]+" mg/dL. Fictional readings.");
}
function stop(){clearInterval(playback);playback=null;document.getElementById("play").textContent="Play the day";}
events.forEach(([sample,time])=>{const b=document.createElement("button");b.textContent=time;b.onclick=()=>{stop();slider.value=sample;render();};document.getElementById("moments").append(b);});
slider.oninput=()=>{stop();render();};
document.getElementById("play").onclick=()=>{
 if(playback){stop();return;}
 if(Number(slider.value)===32)slider.value=0;
 document.getElementById("play").textContent="Pause";
 playback=setInterval(()=>{slider.value=Number(slider.value)+1;render();if(Number(slider.value)===32)stop();},700);
 render();
};
new ResizeObserver(render).observe(document.getElementById("graph"));render();
