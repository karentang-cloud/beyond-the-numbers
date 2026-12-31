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

const diagnosisStory = [
  {
    tab: "Screening",
    when: "26 weeks · a routine visit",
    title: "“I felt fine. Why do I need a test?”",
    narrative: "At a routine prenatal visit, Emmie is offered a glucose screening test. She feels well and is surprised that she needs it. Her clinician explains the purpose and what the visit will involve.",
    thought: "“I write down my questions before the appointment so I won’t forget them.”",
    learnTitle: "Screening can find something symptoms do not reveal",
    learn: "Gestational diabetes can have few noticeable symptoms. Screening commonly takes place at 24–28 weeks, with earlier testing for some people.",
    source: "https://www.cdc.gov/diabetes/about/gestational-diabetes.html"
  },
  {
    tab: "Further testing",
    when: "A follow-up appointment",
    title: "Getting a clearer answer",
    narrative: "Emmie’s screening result leads to a longer oral glucose tolerance test. She follows the preparation instructions her clinic gives her. Staff explain the glucose drink, blood draws, and when she will hear back.",
    thought: "“The waiting makes me nervous. Knowing what happens next helps.”",
    learnTitle: "One possible testing pathway",
    learn: "A screening test may be followed by a diagnostic glucose tolerance test. Some clinics use a different sequence. A clinician interprets the results.",
    source: "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/gestational/tests-diagnosis"
  },
  {
    tab: "Diagnosis",
    when: "The results conversation",
    title: "A diagnosis and a chance to ask questions",
    narrative: "Emmie’s clinician tells her that her results meet the criteria for gestational diabetes. She worries about herself and her baby. They discuss how pregnancy can change insulin response and how care can reduce risks.",
    thought: "“I need information I can understand, and someone who will listen.”",
    learnTitle: "Understanding the mechanism",
    learn: "Pregnancy-related insulin resistance can increase the need for insulin. Gestational diabetes develops when the body cannot meet that need.",
    source: "https://www.cdc.gov/diabetes/about/gestational-diabetes.html"
  },
  {
    tab: "Daily care",
    when: "Learning her individual plan",
    title: "Finding a routine that fits her life",
    narrative: "Emmie meets her care team to learn glucose checks and her personal goals. She asks for a nutrition plan that includes foods she enjoys, discusses suitable activity, and agrees on how to share results and get help.",
    thought: "“I’m learning a new skill. I don’t have to figure everything out alone.”",
    learnTitle: "Care is individualized",
    learn: "Treatment can include glucose monitoring, an eating plan, suitable activity, and medication. The team provides the person’s targets and instructions.",
    source: "https://diabetes.org/living-with-diabetes/pregnancy/gestational-diabetes/how-to-treat-gestational-diabetes"
  },
  {
    tab: "Adjusting care",
    when: "A later care-team review",
    title: "A change in treatment",
    narrative: "In this fictional story, Emmie’s team recommends insulin after reviewing her glucose records. They teach her how to use the prescribed treatment and when to contact them. Her partner asks what practical help she would like.",
    thought: "“A change in my plan is a reason to ask questions and get support.”",
    learnTitle: "Support without blame",
    learn: "Some people need insulin to meet their pregnancy glucose goals. Follow the clinician’s instructions and ask about concerns, including low glucose.",
    source: "https://diabetes.org/living-with-diabetes/pregnancy/gestational-diabetes/how-to-treat-gestational-diabetes"
  },
  {
    tab: "After birth",
    when: "Planning care beyond pregnancy",
    title: "Emmie’s health still matters",
    narrative: "After the baby arrives, Emmie’s team reviews her treatment and arranges postpartum diabetes testing. With her permission, her partner helps with transport and reminders. She keeps a list of questions for her follow-up visit.",
    thought: "“Caring for my baby includes making room for my own care.”",
    learnTitle: "Keep follow-up on the calendar",
    learn: "Testing after birth checks whether diabetes remains. Future Type 2 risk is higher after gestational diabetes, so continuing screening is important.",
    source: "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/gestational/after-your-baby-is-born"
  }
];
let storyIndex = 0;
function showStory(index) {
  storyIndex = index;
  const chapter = diagnosisStory[index];
  select(el("storyTabs"), index);
  for (const [id, value] of Object.entries({
    storyWhen: chapter.when,
    storyHeading: chapter.title,
    storyNarrative: chapter.narrative,
    storyThought: chapter.thought,
    storyLearnTitle: chapter.learnTitle,
    storyLearn: chapter.learn
  })) el(id).textContent = value;
  el("storySource").href = chapter.source;
  el("storyCount").textContent = (index + 1) + " of " + diagnosisStory.length;
  el("storyPrevious").disabled = index === 0;
  el("storyNext").disabled = index === diagnosisStory.length - 1;
}
diagnosisStory.forEach((chapter, index) => {
  const button = document.createElement("button");
  button.textContent = chapter.tab;
  button.onclick = () => showStory(index);
  el("storyTabs").append(button);
});
el("storyPrevious").onclick = () => showStory(Math.max(0, storyIndex - 1));
el("storyNext").onclick = () => showStory(Math.min(diagnosisStory.length - 1, storyIndex + 1));
showStory(0);
