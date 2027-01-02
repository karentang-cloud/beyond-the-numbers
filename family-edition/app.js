"use strict";
const el = id => document.getElementById(id);
const lowSource = "https://www.cdc.gov/diabetes/treatment/treatment-low-blood-sugar-hypoglycemia.html";
const lowSigns = "https://www.cdc.gov/diabetes/about/low-blood-sugar-hypoglycemia.html";
const dkaSource = "https://www.cdc.gov/diabetes/about/diabetic-ketoacidosis.html";
const supportSource = "../understanding-diabetes/#support";
const questions = [
  {
    id: "low",
    title: "Karen says she feels shaky and thinks she is low.",
    context: "Practice scenario: she is awake and can swallow safely.",
    choices: ["Help her check and follow her established low-treatment and recheck plan.", "Tell her to wait until the next meal.", "Give extra insulin to correct the low."],
    correct: 0,
    why: "Recognize a possible low and support her agreed plan. Have the recommended fast-acting carbohydrate available.",
    source: lowSigns
  },
  {
    id: "severe",
    title: "Karen is unconscious or having a seizure.",
    context: "Practice scenario: a possible severe low. Treat this as an emergency.",
    choices: ["Put juice in her mouth.", "Call 911; use prescribed glucagon as instructed if available. Give nothing by mouth.", "Wait for a CGM update before taking action."],
    correct: 1,
    why: "Emergency help and prescribed glucagon can be lifesaving. Oral food or drink is unsafe when swallowing is impaired.",
    source: lowSource
  },
  {
    id: "insulin",
    title: "What does Karen’s family need to understand about insulin?",
    context: "Consider T1D management during ordinary days and illness.",
    choices: ["A family member can choose her insulin dose from a single reading.", "Insulin is optional if she eats less.", "Insulin is essential in T1D; never withhold her prescribed medication. Follow her clinical plan and contact her care team for uncertainty."],
    correct: 2,
    why: "The body needs insulin in T1D. Her clinical plan guides dose changes and sick-day care.",
    source: "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-1-diabetes"
  },
  {
    id: "dka",
    title: "Karen is vomiting and breathing deeply, and ketones are high.",
    context: "Practice scenario: possible DKA.",
    choices: ["Seek emergency care immediately.", "Suggest exercise to bring glucose down.", "Assume she only needs sleep."],
    correct: 0,
    why: "Possible DKA is an emergency. Symptoms and ketones matter; do not delay getting medical help.",
    source: dkaSource
  },
  {
    id: "illness",
    title: "Karen feels ill and asks for practical help.",
    context: "Practice scenario: no immediate emergency signs are described.",
    choices: ["Tell her to stop insulin until she eats normally.", "Help find her sick-day plan, supplies, and care-team contact.", "Make up new glucose targets for her."],
    correct: 1,
    why: "A clinician-developed sick-day plan guides monitoring, ketone checks, insulin, fluids, and when to seek help.",
    source: "https://diabetesjournals.org/care/article/doi/10.2337/dci26-0122/172498/The-Management-of-Type-1-Diabetes-in-Adults-The"
  },
  {
    id: "devices",
    title: "Which tools has Karen shared that she uses?",
    context: "Use Karen’s own message above.",
    choices: ["Only a CGM, with no other testing supplies.", "A CGM that measures glucose and ketones together.", "A Dexcom CGM, a blood glucose meter, and ketone testing strips."],
    correct: 2,
    why: "These are the tools Karen identified. The meter helps confirm glucose when necessary, and separate strips help monitor ketones. Treat her tools with respect.",
    source: "#from-karen"
  },
  {
    id: "boundaries",
    title: "You want to see Karen’s glucose readings.",
    context: "Practice scenario: an ordinary moment, with no emergency.",
    choices: ["Ask what involvement and data sharing she wants.", "Demand access because you are family.", "Share her readings with other relatives without asking."],
    correct: 0,
    why: "Agree on privacy and support boundaries together. Plan in advance how family should respond in an emergency.",
    source: supportSource
  },
  {
    id: "blame",
    title: "At dinner, Karen mentions a higher reading.",
    context: "Practice scenario: she is managing it and has not asked for treatment advice.",
    choices: ["Tell her what foods she is allowed to eat.", "Ask if she would like help, and avoid judging her effort or choices.", "Assume she has ignored her diabetes."],
    correct: 1,
    why: "Glucose has many influences. Offer support and respect her management decisions rather than assigning blame.",
    source: "../"
  },
  {
    id: "alarms",
    title: "Karen’s Dexcom sounds an alarm while she is awake and responding normally.",
    context: "What does Karen ask her family to do?",
    choices: ["Treat every alarm as an emergency regardless of context.", "Stay calm and ask whether she needs assistance.", "Silence her alerts without asking."],
    correct: 1,
    why: "Karen says not every alarm needs an emergency response. Ask how to help. Unconsciousness, seizure, or inability to swallow safely requires emergency action.",
    source: "#from-karen"
  },
  {
    id: "food",
    title: "A relative starts criticizing Karen’s food choices or body weight.",
    context: "How can you support her stated boundaries?",
    choices: ["Help redirect the conversation and respect her choices and privacy.", "Join in to motivate her.", "Hide food from her."],
    correct: 0,
    why: "Karen explicitly asks for no criticism of food or weight and for adequate nourishment. Support means respect and practical help.",
    source: "#from-karen"
  },
  {
    id: "range",
    title: "Someone expects Karen to achieve 100% time in range.",
    context: "What does her family need to remember?",
    choices: ["A perfect graph proves someone’s worth.", "Family should impose stricter targets.", "Respect her clinical goals and avoid pressure for a perfect graph."],
    correct: 2,
    why: "Karen asks not to be pressured toward 100% time in range. Her management is not a measure of character, discipline, or worth.",
    source: "#from-karen"
  },
  {
    id: "rest",
    title: "Karen says she needs rest, nourishment, and some privacy.",
    context: "What support has she asked for?",
    choices: ["Keep questioning her until the numbers look better.", "Respect those needs and offer the help she wants.", "Give unsolicited treatment advice instead."],
    correct: 1,
    why: "Karen values patience, compassion, and independence. Make room for nourishment, rest, and privacy, and follow the agreed emergency plan if urgent symptoms appear.",
    source: "#from-karen"
  }
];
let activeQuestions = [...questions];
let currentIndex = 0;
let checked = false;
const answers = new Map();

function renderQuestion(focus = false) {
  const question = activeQuestions[currentIndex];
  checked = false;
  el("quizCard").hidden = false;
  el("results").hidden = true;
  el("progress").textContent = "Question " + (currentIndex + 1) + " of " + activeQuestions.length;
  el("quizProgress").max = activeQuestions.length;
  el("quizProgress").value = currentIndex;
  el("questionTitle").textContent = question.title;
  el("questionContext").textContent = question.context;
  el("answerChoices").replaceChildren();
  const legend = document.createElement("legend");
  legend.textContent = "Choose a response";
  el("answerChoices").append(legend);
  question.choices.forEach((choice, index) => {
    const label = document.createElement("label");
    label.className = "answer";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "answer";
    input.value = index;
    input.addEventListener("change", () => { el("checkAnswer").disabled = false; });
    label.append(input, document.createTextNode(choice));
    el("answerChoices").append(label);
  });
  el("checkAnswer").hidden = false;
  el("checkAnswer").disabled = true;
  el("feedback").hidden = true;
  el("nextQuestion").hidden = true;
  if (focus) el("questionTitle").focus();
}

el("checkAnswer").addEventListener("click", () => {
  if (checked) return;
  const input = el("answerChoices").querySelector("input:checked");
  if (!input) return;
  checked = true;
  const question = activeQuestions[currentIndex];
  const choice = Number(input.value);
  answers.set(question.id, choice);
  el("feedbackTitle").textContent = choice === question.correct ? "That’s a supportive response." : "Let’s review this together.";
  el("feedbackText").textContent = (choice === question.correct ? "" : "Recommended response: " + question.choices[question.correct] + " ") + question.why;
  el("feedbackSource").href = question.source;
  el("feedback").classList.toggle("review", choice !== question.correct);
  el("feedback").hidden = false;
  el("answerChoices").querySelectorAll("input").forEach(item => { item.disabled = true; });
  el("checkAnswer").hidden = true;
  el("nextQuestion").hidden = false;
  el("nextQuestion").textContent = currentIndex === activeQuestions.length - 1 ? "See my review" : "Next question";
  el("quizProgress").value = currentIndex + 1;
});

function showResults() {
  const attempted = questions.filter(question => answers.has(question.id));
  const correct = attempted.filter(question => answers.get(question.id) === question.correct);
  el("quizCard").hidden = true;
  el("results").hidden = false;
  el("score").textContent = correct.length + " of " + attempted.length + " responses matched the guidance";
  el("reviewList").replaceChildren();
  attempted.forEach(question => {
    const item = document.createElement("article");
    item.className = "review-item";
    const status = document.createElement("p");
    status.className = "status";
    status.textContent = answers.get(question.id) === question.correct ? "REVIEWED" : "PRACTICE AGAIN";
    const title = document.createElement("h4");
    title.textContent = question.title;
    const response = document.createElement("p");
    response.textContent = "Recommended response: " + question.choices[question.correct];
    const why = document.createElement("p");
    why.textContent = question.why;
    item.append(status, title, response, why);
    el("reviewList").append(item);
  });
  el("reviewMissed").disabled = correct.length === attempted.length;
  el("results").focus();
}

el("nextQuestion").addEventListener("click", () => {
  if (currentIndex === activeQuestions.length - 1) showResults();
  else { currentIndex += 1; renderQuestion(true); }
});
el("restartQuiz").addEventListener("click", () => {
  answers.clear();
  activeQuestions = [...questions];
  currentIndex = 0;
  renderQuestion(true);
});
el("reviewMissed").addEventListener("click", () => {
  activeQuestions = questions.filter(question => answers.has(question.id) && answers.get(question.id) !== question.correct);
  currentIndex = 0;
  renderQuestion(true);
});
el("downloadResults").addEventListener("click", () => {
  const lines = ["Karen’s Family Edition — Practice Review", "Educational practice, not a clinical qualification.", ""];
  questions.filter(question => answers.has(question.id)).forEach(question => {
    lines.push(question.title, "My answer: " + question.choices[answers.get(question.id)], "Recommended: " + question.choices[question.correct], question.why, "");
  });
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "karens-family-practice-review.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  el("downloadStatus").textContent = "Review downloaded. It has not been sent to Karen.";
});
const planItems = [
  "Review Karen’s Dexcom, blood glucose meter, and ketone strips, and ask how she wants help with alarms.",
  "Learn Karen’s own low symptoms and her prescribed treatment and recheck plan. Never withhold her medication.",
  "Locate fast-acting carbohydrates and prescribed glucagon; practice with the product’s training instructions.",
  "Review her clinical sick-day, ketone-testing, and device-backup plans together.",
  "Agree on privacy, CGM sharing, and check-ins. Review her boundaries about food, weight, rest, nourishment, and time-in-range pressure.",
  "Know when to call emergency services and where her care-team contacts are kept."
];
planItems.forEach(text => {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.addEventListener("change", () => {
    const count = el("planChecklist").querySelectorAll("input:checked").length;
    el("checklistStatus").textContent = count + " of " + planItems.length + " conversations reviewed together.";
  });
  label.append(input, document.createTextNode(text));
  el("planChecklist").append(label);
});
renderQuestion();
