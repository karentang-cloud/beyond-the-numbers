"use strict";
const el=id=>document.getElementById(id);
window.diabetesView={type:1,part:0,meal:true,paused:matchMedia("(prefers-reduced-motion: reduce)").matches};
const chapters=[
["Pregnancy & insulin","CHANGING NEEDS","Pregnancy hormones can make cells less responsive to insulin. The pancreas usually increases production. Gestational diabetes develops when that increase does not meet the body’s needs.","The model","Teal particles represent insulin. Gold particles represent glucose near a body cell.","https://www.cdc.gov/diabetes/about/gestational-diabetes.html"],
["Screening","FINDING OUT","Gestational diabetes may cause no obvious symptoms. Testing helps identify it so a care team can discuss next steps.","Ask your clinician","Which test will I have, how should I prepare, and when will we discuss the results?","https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/gestational/tests-diagnosis"],
["Care during pregnancy","AN INDIVIDUAL PLAN","Care can include glucose monitoring, nutrition support, appropriate activity, and medicines such as insulin when needed.","Shared planning","A team can help adapt care to food preferences, routines, and pregnancy needs.","https://diabetes.org/living-with-diabetes/pregnancy/gestational-diabetes/how-to-treat-gestational-diabetes"],
["After birth","ONGOING FOLLOW-UP","Ask about postpartum diabetes testing, typically 4–12 weeks after birth, and continuing screening afterward.","Keep the appointment","Arrange follow-up and discuss your future risk and support needs.","https://diabetesjournals.org/care/article/50/Supplement_1/S362/173030/15-Management-of-Diabetes-in-Pregnancy-Standards"]
];
function select(parent,index){[...parent.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));}
function chapter(index){select(el("chapters"),index);const [title,label,text,heading,detail,source]=chapters[index];el("chapterTitle").textContent=title;el("chapterLabel").textContent=label;el("chapterText").textContent=text;el("takeawayTitle").textContent=heading;el("takeaway").textContent=detail;el("chapterSource").href=source;window.diabetesView.part=index===0?0:2;}
chapters.forEach(([title],i)=>{const b=document.createElement("button");b.textContent=title;b.onclick=()=>chapter(i);el("chapters").append(b);});
[
["Glucose challenge","In one common approach, a blood sample is taken after a glucose drink. This screens for whether further testing is needed."],
["Glucose tolerance test","A longer test may be used to confirm the diagnosis. Other protocols use a different test sequence. Follow your clinician’s preparation instructions."],
["Discussing the results","Your team explains what the results mean and, if needed, creates a care plan. This exhibit does not interpret personal test results."]
].forEach(([title,text])=>{const d=document.createElement("details"),s=document.createElement("summary"),p=document.createElement("p");s.textContent=title;p.textContent=text;d.append(s,p);el("screening").append(d);});
const situations=[
["A new diagnosis","Emmie is worried and wonders whether she caused this.","You deserve support. What would make today easier?","Offer a listening ear and help with care-team questions."],
["A care plan","Emmie is trying to fit appointments and monitoring into her routine.","Would it help if I came along or helped organize your questions?","Ask before taking over. Her care team guides targets and treatment."],
["Insulin is recommended","Emmie’s clinician recommends insulin, and she feels discouraged.","This is one way your team can support you and your pregnancy.","Avoid blame and unsolicited dose advice. Encourage questions about the prescribed plan."],
["After the baby arrives","Emmie is balancing newborn care with follow-up appointments.","Can I help with transport or reminders for your follow-up visit?","Practical help can make postpartum care easier to attend."]
];
function situation(i){select(el("situations"),i);el("situationTitle").textContent=situations[i][0];el("situationText").textContent=situations[i][1];el("responseQuote").textContent="“"+situations[i][2]+"”";el("responseText").textContent=situations[i][3];el("response").hidden=true;el("showResponse").setAttribute("aria-expanded","false");el("showResponse").textContent="Explore a supportive response";}
situations.forEach(([title],i)=>{const b=document.createElement("button");b.textContent=title;b.onclick=()=>situation(i);el("situations").append(b);});
el("showResponse").onclick=()=>{const open=el("response").hidden;el("response").hidden=!open;el("showResponse").setAttribute("aria-expanded",String(open));el("showResponse").textContent=open?"Hide response":"Explore a supportive response";};
const questions=[
["Screening","Which screening test do I need, and how should I prepare?"],
["Glucose monitoring","What are my individual glucose goals and monitoring instructions?"],
["Food and movement","Can we make a plan that fits my food preferences and safe activity options?"],
["Medicines","If medicine is recommended, how do I use it and who do I contact with questions?"],
["After birth","When should I have postpartum testing and ongoing screening?"]
];
function chosen(){return [...el("questionOptions").querySelectorAll("input:checked")].map(input=>questions[Number(input.value)][1]);}
function update(){el("questionList").replaceChildren();chosen().forEach(q=>{const li=document.createElement("li");li.textContent=q;el("questionList").append(li);});el("emptyQuestions").hidden=chosen().length>0;el("downloadQuestions").disabled=chosen().length===0;}
questions.forEach(([title],i)=>{const l=document.createElement("label"),input=document.createElement("input");l.className="question-option";input.type="checkbox";input.value=i;input.onchange=update;l.append(input,document.createTextNode(title));el("questionOptions").append(l);});
el("downloadQuestions").onclick=()=>{const blob=new Blob(["My care-team questions\n\n"+chosen().map((q,i)=>(i+1)+". "+q).join("\n")],{type:"text/plain"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="gestational-diabetes-questions.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);el("downloadStatus").textContent="Question list downloaded.";};
el("motion").textContent=window.diabetesView.paused?"Play animation":"Pause animation";
el("motion").setAttribute("aria-pressed",String(window.diabetesView.paused));
el("motion").onclick=()=>{window.diabetesView.paused=!window.diabetesView.paused;el("motion").textContent=window.diabetesView.paused?"Play animation":"Pause animation";el("motion").setAttribute("aria-pressed",String(window.diabetesView.paused));};
chapter(0);situation(0);update();
