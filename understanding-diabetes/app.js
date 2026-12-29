"use strict";
const types=[
{title:"Type 1 diabetes",label:"AUTOIMMUNE · INSULIN DEFICIENCY",text:"The immune system damages pancreatic beta cells. As insulin production falls, insulin from treatment becomes essential. Type 1 can develop at any age.",source:"https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-1-diabetes",parts:[
["Beta cells","These pancreatic cells make insulin. Autoimmune damage reduces their ability to do so."],
["Immune activity","An immune response mistakenly targets insulin-producing cells. The coral particles symbolize this process."],
["Body cell","Insulin helps glucose enter cells. The model illustrates reduced insulin supply, alongside the important role of treatment."]],meal:"After a meal, glucose enters the blood. People with Type 1 need prescribed insulin to help their bodies use it. This model shows the underlying mechanism, with no simulated dose or glucose prediction."},
{title:"Type 2 diabetes",label:"INSULIN RESISTANCE · CHANGING SUPPLY",text:"Body cells respond less effectively to insulin, and the pancreas cannot make enough to meet the body’s needs. Biology, genetics, and environment contribute; care is individualized.",source:"https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes",parts:[
["Beta cells","The pancreas may initially produce extra insulin. Over time, production can become insufficient."],
["Insulin response","The teal particles represent insulin. A weaker cellular response is called insulin resistance."],
["Body cell","Glucose uptake is affected by reduced insulin response and supply. Treatment can include medicines, insulin, and support for daily health."]],meal:"Glucose rises after food is absorbed. Insulin resistance and an insufficient insulin supply can make regulation harder. Responses vary with the person and treatment."},
{title:"LADA",label:"SLOWLY PROGRESSING AUTOIMMUNE DIABETES",text:"Latent autoimmune diabetes in adults involves gradual immune damage to beta cells. Early insulin production may remain, so it can initially resemble Type 2. Insulin needs increase as production declines.",source:"https://professional.diabetes.org/sites/dpro/files/2026-01/pel-lada-misdiagnosis-rev-1-26-26.pdf",parts:[
["Beta cells","Some insulin production may remain at diagnosis, then decline over time."],
["Immune activity","Like other autoimmune Type 1 diabetes, LADA involves immune damage to insulin-producing cells. The rate varies."],
["Body cell","The effect of reduced insulin supply becomes more pronounced as beta-cell function declines. Assessment guides appropriate treatment."]],meal:"The response to a meal depends partly on remaining insulin production and treatment. This snapshot shows partial production, rather than a fixed stage everyone follows."}
];
window.diabetesView={type:0,part:0,meal:false,paused:matchMedia("(prefers-reduced-motion: reduce)").matches};
const el=id=>document.getElementById(id);
function pressed(parent,index){[...parent.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));}
function selectPart(index){window.diabetesView.part=index;el("partTitle").textContent=types[window.diabetesView.type].parts[index][0];el("partText").textContent=types[window.diabetesView.type].parts[index][1];pressed(el("partTabs"),index);}
function selectType(index){
 window.diabetesView.type=index;window.diabetesView.meal=false;
 const type=types[index];
 el("typeTitle").textContent=type.title;el("typeLabel").textContent=type.label;el("typeText").textContent=type.text;el("typeSource").href=type.source;
 el("meal").setAttribute("aria-pressed","false");el("mealText").textContent="Select a component or explore what happens after a meal.";
 el("partTabs").replaceChildren();type.parts.forEach(([label],i)=>{const b=document.createElement("button");b.textContent=label;b.onclick=()=>selectPart(i);el("partTabs").append(b);});
 pressed(el("typeTabs"),index);selectPart(0);
}
types.forEach((type,i)=>{const b=document.createElement("button");b.textContent=type.title;b.onclick=()=>selectType(i);el("typeTabs").append(b);});
el("meal").onclick=()=>{const state=window.diabetesView;state.meal=!state.meal;el("meal").setAttribute("aria-pressed",String(state.meal));el("mealText").textContent=state.meal?types[state.type].meal:"Select a component or explore what happens after a meal.";};
el("motion").setAttribute("aria-pressed",String(window.diabetesView.paused));
el("motion").textContent=window.diabetesView.paused?"Play animation":"Pause animation";
el("motion").onclick=()=>{const state=window.diabetesView;state.paused=!state.paused;el("motion").setAttribute("aria-pressed",String(state.paused));el("motion").textContent=state.paused?"Play animation":"Pause animation";};
[
["“Type 1 only begins in childhood.”","Type 1 can develop at any age. Adult diagnosis deserves careful assessment."],
["“Insulin use tells you the diabetes type.”","People with different types can use insulin. History and laboratory tests help clinicians classify diabetes."],
["“Type 1.5 is halfway between Type 1 and Type 2.”","LADA is an adult-onset autoimmune form of Type 1. Its slower progression can create initial diagnostic uncertainty."]
].forEach(([question,answer])=>{const detail=document.createElement("details"),summary=document.createElement("summary"),p=document.createElement("p");summary.textContent=question;p.textContent=answer;detail.append(summary,p);el("myths").append(detail);});
const steps=[
["Too little insulin","Cells cannot use glucose effectively. The liver shifts toward breaking down fat for fuel.","Insulin shortage",4,"#e5bd65"],
["Ketones accumulate","Fat breakdown produces ketones. Excess production can overwhelm the body and make the blood acidic.","Ketone buildup",12,"#e98671"],
["Fluid loss adds strain","High glucose increases urine losses. Dehydration and electrolyte changes can worsen the situation.","Fluid loss",7,"#78cbd2"],
["Emergency treatment","Suspected DKA needs urgent medical help. Hospital teams monitor and treat insulin shortage, fluid loss, and electrolyte changes.","Medical care",5,"#a9d6ad"]
];
let step=0;
function selectStep(i){step=i;pressed(el("dkaSteps"),i);el("stepLabel").textContent="EXPLORE THE PROCESS";el("stepTitle").textContent=steps[i][0];el("stepText").textContent=steps[i][1];el("processSymbol").textContent=steps[i][2];el("particles").replaceChildren();for(let j=0;j<steps[i][3];j++){const bead=document.createElement("i");bead.style.background=steps[i][4];el("particles").append(bead);}el("nextStep").textContent=i===3?"Start again":"Next step";}
steps.forEach(([name],i)=>{const b=document.createElement("button");b.textContent=name;b.onclick=()=>selectStep(i);el("dkaSteps").append(b);});
el("nextStep").onclick=()=>selectStep((step+1)%4);
selectType(0);selectStep(0);
