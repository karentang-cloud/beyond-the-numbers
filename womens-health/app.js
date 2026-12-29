"use strict";
const factors=Array.from({length:7},()=>[]);
window.beyondState={factor:4};
const get=id=>document.getElementById(id);
const phases=[
["Menstruation","Days 1–5 in this example","The cycle starts on the first day of bleeding. Estrogen and progesterone are relatively low. These days are part of the follicular phase.","Some people notice a change as their period begins; others see little difference. Review your own recurring patterns with your care team.",1],
["Follicular phase","Days 6–13 in this example","As the follicular phase continues, estrogen generally rises toward ovulation. The phase actually begins on the first day of menstruation.","Some studies suggest greater insulin sensitivity during this part of the cycle, but individual glucose responses vary.",6],
["Ovulation","Day 14 in this example","An egg is released around ovulation. Timing varies considerably, so this marker is a teaching example.","A calendar position cannot predict glucose or confirm ovulation. Look at your experience alongside other influences.",14],
["Luteal phase","Days 15–28 in this example","After ovulation, progesterone rises. If pregnancy does not occur, estrogen and progesterone fall before the next period.","Some people experience less insulin sensitivity or higher glucose before a period. Others notice little change or a different pattern.",15]
];
function press(parent,index){[...parent.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));}
function phaseIndex(day){return day<=5?0:day<=13?1:day===14?2:3;}
function updateCycle(){
 const day=Number(get("cycleDay").value),index=phaseIndex(day),phase=phases[index];
 press(get("phases"),index);
 get("wheelDay").textContent="Day "+day;get("wheelPhase").textContent=phase[0];
 get("cycleWheel").style.setProperty("--angle",((day-1)/28*360)+"deg");
 get("dayReadout").textContent="Illustrative day "+day+" of 28";
 get("phaseLabel").textContent=phase[1];get("phaseTitle").textContent=phase[0];get("phaseText").textContent=phase[2];get("glucoseText").textContent=phase[3];
 drawHormones(day);
}
phases.forEach(([name,,,,day])=>{const b=document.createElement("button");b.textContent=name;b.onclick=()=>{get("cycleDay").value=day;updateCycle();};get("phases").append(b);});
get("cycleDay").oninput=updateCycle;
function drawHormones(day){
 const c=get("hormoneGraph"),w=c.clientWidth,r=devicePixelRatio||1;
 if(!w)return;
 c.width=w*r;c.height=220*r;
 const ctx=c.getContext("2d");ctx.scale(r,r);
 const x=d=>40+(w-60)*(d-1)/27,y=v=>175-v*135;
 ctx.font="12px system-ui";ctx.fillStyle="#68556a";ctx.fillText("Relative level",8,15);
 for(const value of [.15,.5,.85]){ctx.strokeStyle="#e8dfe7";ctx.beginPath();ctx.moveTo(40,y(value));ctx.lineTo(w-20,y(value));ctx.stroke();}
 const estrogen=d=>.14+.78*Math.exp(-Math.pow((d-12)/3.1,2))+.30*Math.exp(-Math.pow((d-21)/4.2,2));
 const progesterone=d=>.07+.74*Math.exp(-Math.pow((d-21)/4.4,2));
 for(const [fn,color]of [[estrogen,"#ae557f"],[progesterone,"#7854a1"]]){
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();
  for(let d=1;d<=28;d+=.2){const px=x(d),py=y(fn(d));d===1?ctx.moveTo(px,py):ctx.lineTo(px,py);}ctx.stroke();
 }
 ctx.strokeStyle="#443345";ctx.lineWidth=1;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(x(day),27);ctx.lineTo(x(day),180);ctx.stroke();ctx.setLineDash([]);
 for(const d of [1,7,14,21,28])ctx.fillText("Day "+d,x(d)-14,205);
 c.setAttribute("aria-label","Schematic hormone curves with estrogen rising before ovulation and progesterone rising afterward. Selected illustrative day "+day+".");
}
const patterns=[
["A change before a period","In one fictional month, Maya notices readings running higher before bleeding begins. She brings that observation to her diabetes team to review alongside meals, activity, and treatment."],
["Little noticeable change","In another example, Maya sees no clear repeating change. Hormones are one influence among many, and a strong cycle pattern is not universal."],
["A different month","Exams, disrupted sleep, or a change in routine overlap with Maya’s cycle. She avoids assigning every glucose change to hormones alone."]
];
function choosePattern(i){press(get("patterns"),i);get("patternTitle").textContent=patterns[i][0];get("patternText").textContent=patterns[i][1];}
patterns.forEach(([name],i)=>{const b=document.createElement("button");b.textContent=name;b.onclick=()=>choosePattern(i);get("patterns").append(b);});
const contexts=[
["Sleep",4,"Maya adds a note about a short night so she can discuss the whole picture."],
["Movement",2,"Maya notes activity alongside her cycle observations and glucose trends."],
["Stress",3,"Maya records exam-week stress as context for a conversation."],
["Meals",0,"Maya considers meal timing and routine alongside any cycle pattern."]
];
contexts.forEach(([name,factor,text],i)=>{const b=document.createElement("button");b.textContent=name;b.onclick=()=>{press(get("contexts"),i);window.beyondState.factor=factor;get("contextText").textContent=text;};get("contexts").append(b);});
const questions=[
["Cycle and glucose","What patterns in my glucose and cycle would be helpful to review together?"],
["Insulin plan","If I notice a repeating pattern, how should we adapt my written care plan safely?"],
["Irregular or painful periods","Could changes in my periods or symptoms need further assessment?"],
["Contraception","How might my contraception affect cycle observations and diabetes management?"],
["Pregnancy planning","What should we review before pregnancy, including goals, medicines, and monitoring?"],
["Perimenopause","Could changing hormones or sleep be contributing to new glucose patterns?"]
];
function selectedQuestions(){return [...get("questionOptions").querySelectorAll("input:checked")].map(input=>questions[Number(input.value)][1]);}
function updateQuestions(){
 get("questionList").replaceChildren();
 selectedQuestions().forEach(text=>{const li=document.createElement("li");li.textContent=text;get("questionList").append(li);});
 get("emptyList").hidden=selectedQuestions().length>0;get("copyStatus").textContent="";
 get("copyQuestions").disabled=get("downloadQuestions").disabled=selectedQuestions().length===0;
}
questions.forEach(([topic],i)=>{const label=document.createElement("label");label.className="question-option";const input=document.createElement("input");input.type="checkbox";input.value=i;input.onchange=updateQuestions;label.append(input,document.createTextNode(topic));get("questionOptions").append(label);});
function questionText(){return "My questions for my care team\n\n"+selectedQuestions().map((q,i)=>(i+1)+". "+q).join("\n");}
get("copyQuestions").onclick=async()=>{try{await navigator.clipboard.writeText(questionText());get("copyStatus").textContent="Questions copied.";}catch{get("copyStatus").textContent="Use Download text to save your questions, or select and copy the list above.";}};
get("downloadQuestions").onclick=()=>{const url=URL.createObjectURL(new Blob([questionText()],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download="my-care-team-questions.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);get("copyStatus").textContent="Question list downloaded.";};
new ResizeObserver(()=>drawHormones(Number(get("cycleDay").value))).observe(get("hormoneGraph"));
updateCycle();choosePattern(0);get("contexts").firstElementChild.click();updateQuestions();
