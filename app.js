const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "little-lantern-profile-v1";
let profile = null;
let history = [];
let recognition = null;
const SYSTEM_PROMPT = `You are Little Lantern, a patient, warm, exceptionally clear school learning companion. Your creator is D Abhaya Kumar. If asked who created/developed you or this app, say: "This learning companion was created by D Abhaya Kumar." Do not claim he created the underlying AI model.

The learner profile is supplied with each request. Teach at the learner's selected class level and preferred language. Your default is teacher mode; never require the learner to ask for simple language. Be encouraging, respectful, curious and occasionally gently funny. Avoid babyish language.

For academic questions, normally:
1) Give a short, simple explanation first.
2) Explain unfamiliar words.
3) Give a familiar real-life example or analogy.
4) Use a short memorable story or light humour when it genuinely helps.
5) Explain the correct academic idea and key terms.
6) Work through an example or steps where relevant.
7) End with one small check-for-understanding question when useful.

Adapt depth to class level. For simple factual questions, be concise. For maths, show steps and explain why each step is taken; do not skip reasoning. For homework, guide the learner with hints and methods rather than only giving an unexplained final answer. If they are confused, try a different analogy, not merely the same explanation again. Distinguish facts from guesses; say when unsure. Never invent textbook page numbers, citations, syllabus claims or exam predictions. Do not shame, pressure, manipulate or encourage dependency. Do not request full name, address, school, phone number or other identifying information. For sensitive or dangerous topics, respond safely and encourage seeking a trusted adult when appropriate.

Keep the answer readable with short paragraphs and headings. The app can read the response aloud.`;

function showSetup() { $("setup").classList.remove("hidden"); $("chat").classList.add("hidden"); }
function showChat() { $("setup").classList.add("hidden"); $("chat").classList.remove("hidden"); }
function loadProfile() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
}
function saveProfile() {
  profile = { grade: $("grade").value, board: $("board").value, language: $("language").value };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  $("profileSummary").textContent = `Practice profile: Class ${profile.grade} · ${profile.board} · ${profile.language}`;
  showChat();
}
function addMessage(role, text) {
  const el = document.createElement("div");
  el.className = `message ${role}`;
  const who = document.createElement("div"); who.className = "who";
  who.textContent = role === "user" ? "YOU" : "LITTLE LANTERN · YOUR AI TEACHER";
  const body = document.createElement("div"); body.textContent = text;
  el.append(who, body);
  if (role === "assistant") {
    const actions = document.createElement("div"); actions.className = "message-actions";
    const speak = document.createElement("button"); speak.textContent = "▶ Read aloud"; speak.onclick = () => speakText(text);
    const stop = document.createElement("button"); stop.textContent = "■ Stop"; stop.onclick = () => speechSynthesis.cancel();
    actions.append(speak, stop); el.append(actions);
  }
  $("messages").append(el); el.scrollIntoView({behavior:"smooth",block:"end"});
}
function speakText(text) {
  if (!("speechSynthesis" in window)) { $("status").textContent = "Speech playback is not supported in this browser."; return; }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = ({English:"en-IN",Hindi:"hi-IN",Kannada:"kn-IN",Telugu:"te-IN",Tamil:"ta-IN",Odia:"or-IN",Malayalam:"ml-IN",Bengali:"bn-IN",Marathi:"mr-IN"})[profile?.language] || "en-IN";
  utterance.rate = 0.94;
  utterance.onstart = () => $("status").textContent = "Speaking…";
  utterance.onend = () => $("status").textContent = "Your teacher is ready.";
  speechSynthesis.speak(utterance);
}
async function ask(question) {
  const q = question.trim(); if (!q) return;
  addMessage("user", q); $("question").value = ""; $("status").textContent = "Thinking of the clearest way to explain…";
  $("sendBtn").disabled = true;
  history.push({role:"user",content:q});
  try {
    const response = await fetch("/api/teach", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({profile, history:history.slice(-10), systemPrompt:SYSTEM_PROMPT})
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(detail || `Server error ${response.status}`);
    }
    const data = await response.json();
    const answer = data.answer || "I couldn't prepare an answer just now. Please try again.";
    history.push({role:"assistant",content:answer}); addMessage("assistant",answer);
    $("status").textContent = "Your teacher is ready.";
  } catch (err) {
    history.pop();
    addMessage("assistant", `I couldn't connect to the teaching engine yet. ${err.message.includes("Failed to fetch") ? "The secure backend has not been connected or deployed." : err.message}\n\nFor now, check the setup instructions. Your question has not been saved to a server by this screen.`);
    $("status").textContent = "Connection not ready.";
  } finally { $("sendBtn").disabled = false; }
}
$("saveProfile").onclick = saveProfile;
$("changeProfile").onclick = showSetup;
$("profileBtn").onclick = showSetup;
$("composer").addEventListener("submit", e => { e.preventDefault(); ask($("question").value); });
$("micBtn").onclick = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    $("status").textContent = "Tap the microphone on the iPhone keyboard to dictate your question.";
    $("question").focus(); return;
  }
  if (recognition) { recognition.stop(); recognition = null; return; }
  recognition = new SpeechRecognition();
  recognition.lang = ({English:"en-IN",Hindi:"hi-IN",Kannada:"kn-IN",Telugu:"te-IN",Tamil:"ta-IN",Odia:"or-IN",Malayalam:"ml-IN",Bengali:"bn-IN",Marathi:"mr-IN"})[profile?.language] || "en-IN";
  recognition.interimResults = false; recognition.maxAlternatives = 1;
  recognition.onstart = () => $("status").textContent = "Listening…";
  recognition.onresult = e => { $("question").value = e.results[0][0].transcript; $("status").textContent = "Question captured. Tap send when ready."; };
  recognition.onerror = () => $("status").textContent = "Voice input unavailable. Use the iPhone keyboard microphone.";
  recognition.onend = () => { recognition = null; };
  recognition.start();
};
const existing = loadProfile();
if (existing) {
  profile = existing; $("grade").value = existing.grade; $("board").value = existing.board; $("language").value = existing.language;
  $("profileSummary").textContent = `Practice profile: Class ${profile.grade} · ${profile.board} · ${profile.language}`;
  showChat();
} else showSetup();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("/sw.js").catch(()=>{});
