"use strict";
const cdc="https://www.cdc.gov/diabetes/living-with/10-things-that-spike-blood-sugar.html";
const manage="https://www.cdc.gov/diabetes/treatment/index.html";
const mental="https://www.cdc.gov/diabetes/living-with/mental-health.html";
const factors=[
["Food & timing","Carbohydrates raise glucose after eating. Meal timing and insulin action help explain why similar meals can produce different patterns.",manage],
["Insulin","Insulin helps glucose enter cells for energy. In T1D, the body makes little or no insulin, so ongoing insulin treatment is essential.","https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-1-diabetes"],
["Movement","Physical activity can lower blood sugar, including after activity. The response depends on the activity and other factors, so students follow their individual monitoring and activity plan.",manage],
["Stress","Exams, relationships, and the daily work of diabetes can add stress. Stress hormones can affect glucose, while stress can also make daily care harder.",mental],
["Sleep","A short night can make the body use insulin less efficiently. Late study sessions and changing sleep schedules can become part of the glucose story.",cdc],
["Illness & hydration","Illness can raise blood sugar. Dehydration can also concentrate glucose in the blood. Students use their personal sick-day plan when unwell.",cdc],
["Hormones","Early-morning hormone changes can raise blood sugar through the dawn phenomenon. A morning rise can have several contributing causes.",cdc]
];
const moments=[
["7:30 AM","An early start","Maya wakes up after studying late. She notices her morning glucose trend while getting ready for class.",4,"A restless night","Ask what sleep looked like and whether this pattern has happened on other mornings."],
["12:30 PM","Lunch between lectures","The lunch queue is long and Maya’s afternoon class starts soon. Her meal and usual routine happen later today.",0,"A late lunch","Make room for a food break. Discuss recurring schedule challenges with the diabetes care team."],
["3:00 PM","An exam afternoon","Maya feels tense before an exam. Her glucose may change even though she has been sitting in the library.",3,"Exam-day pressure","Ask how she is feeling. Quiet support and a flexible break can help her manage the moment."],
["5:30 PM","Moving across campus","A long walk and a recreation-center session add movement to Maya’s day. Glucose can respond during activity and afterward.",2,"An active evening","Support time for checking glucose and following her established activity plan."],
["9:00 PM","A change of plans","Maya has a sore throat and feels unwell. She revisits the sick-day plan she made with her care team.",5,"Feeling under the weather","Offer practical support, such as bringing water or helping her contact her care team when needed."]
];
function button(parent,label,callback){const b=document.createElement("button");b.textContent=label;b.type="button";b.onclick=callback;parent.append(b);return b;}
function activate(parent,index){[...parent.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));}
function showFactor(index){const [title,text,link]=factors[index];const box=document.getElementById("factorDetail");box.replaceChildren();const h=document.createElement("h3");h.textContent=title;const p=document.createElement("p");p.textContent=text;const a=document.createElement("a");a.href=link;a.textContent="Explore the evidence";a.target="_blank";a.rel="noopener";box.append(h,p,a);activate(document.getElementById("factorButtons"),index);}
function showMoment(index){const [time,title,story,factor,caption,support]=moments[index];const [name,text,source]=factors[factor];for(const [id,value] of Object.entries({time,title,story,factor:name,explanation:text,support,sceneCaption:caption}))document.getElementById(id).textContent=value;document.getElementById("source").href=source;activate(document.getElementById("moments"),index);}
moments.forEach(([time],i)=>button(document.getElementById("moments"),time,()=>showMoment(i)));
factors.forEach(([title],i)=>button(document.getElementById("factorButtons"),title,()=>showFactor(i)));
showMoment(0);showFactor(0);

// Fixed fictional traces demonstrate possibilities without calculating treatment.
const traces = [
  [112,115,121,130,145,159,172,184,191,188,178,165,153],
  [192,190,185,179,170,162,151,143,135,129,124,121,119],
  [155,152,148,142,135,128,120,111,103,96,91,88,90],
  [128,130,134,140,148,157,169,180,189,196,201,204,206],
  [119,122,126,129,133,138,143,147,151,155,158,161,164],
  [144,149,155,162,169,176,183,190,196,203,208,212,215],
  [106,109,114,119,125,132,140,148,154,160,165,168,170]
];
window.beyondState = {factor:4};
const slider = document.getElementById("timeline");
const graph = document.getElementById("glucoseGraph");
let playback = null;
const originalFactor = showFactor;
showFactor = function(index) {
  originalFactor(index);
  window.beyondState.factor=index;
  slider.value=12;
  stopPlayback();
  drawGraph();
};
const originalMoment = showMoment;
showMoment = function(index) {
  originalMoment(index);
  showFactor(moments[index][3]);
};
function stopPlayback() {
  clearInterval(playback);
  playback=null;
  document.getElementById("play").textContent="Play timeline";
}
function drawGraph() {
  const active=window.beyondState.factor;
  const values=traces[active];
  const sample=Number(slider.value);
  const glucose=values[sample];
  const delta=sample ? glucose-values[sample-1] : 0;
  document.getElementById("glucoseValue").textContent=glucose;
  document.getElementById("trendArrow").textContent=delta>3?"↗":delta < -3?"↘":"→";
  document.getElementById("sampleTime").textContent=sample===12?"Now":(180-sample*15)+" min earlier";
  document.getElementById("graphContext").textContent=factors[active][0]+" · One possible fictional pattern over three hours.";
  graph.setAttribute("aria-label",factors[active][0]+": fictional glucose readings "+values.slice(0,sample+1).join(", ")+" mg/dL.");
  const width=graph.clientWidth;
  if (!width) return;
  const ratio=window.devicePixelRatio||1;
  graph.width=width*ratio;graph.height=260*ratio;
  const ctx=graph.getContext("2d");ctx.scale(ratio,ratio);
  const left=45,right=width-18,top=18,bottom=226;
  const x=i=>left+(right-left)*i/12;
  const y=value=>bottom-(value-40)/220*(bottom-top);
  ctx.fillStyle="#e3efdf";ctx.fillRect(left,y(180),right-left,y(70)-y(180));
  ctx.font="12px system-ui";
  [70,120,180,250].forEach(value=>{
    ctx.strokeStyle="#c5d3cc";ctx.beginPath();ctx.moveTo(left,y(value));ctx.lineTo(right,y(value));ctx.stroke();
    ctx.fillStyle="#40584e";ctx.fillText(value,8,y(value)+4);
  });
  ctx.fillText("3 hours ago",left,250);ctx.fillText("Now",right-27,250);
  ctx.strokeStyle="#267b53";ctx.lineWidth=3;ctx.beginPath();
  values.slice(0,sample+1).forEach((value,i)=>i?ctx.lineTo(x(i),y(value)):ctx.moveTo(x(i),y(value)));
  ctx.stroke();
  values.slice(0,sample+1).forEach((value,i)=>{
    ctx.beginPath();ctx.arc(x(i),y(value),i===sample?6:3,0,Math.PI*2);ctx.fillStyle=i===sample?"#163d2a":"#3b9163";ctx.fill();
  });
}
slider.addEventListener("input",()=>{stopPlayback();drawGraph();});
document.getElementById("play").onclick=()=>{
  if(playback){stopPlayback();return;}
  slider.value=0;drawGraph();
  document.getElementById("play").textContent="Pause timeline";
  playback=setInterval(()=>{
    slider.value=Number(slider.value)+1;drawGraph();
    if(Number(slider.value)===12)stopPlayback();
  },650);
};
new ResizeObserver(drawGraph).observe(graph);
showMoment(0);
