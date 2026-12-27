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
