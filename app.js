const WORDS = [
  "a","and","are","as","at","be","been","but","by","call","came","can","come","could","day","did","do","down","each","find","first","for","from","get","go","had","has","have","he","her","him","his","how","I","if","in","into","is","it","jump","just","know","like","little","look","made","make","many","may","me","more","my","new","no","not","now","of","old","one","or","other","out","play","put","ran","read","ride","run","said","saw","see","she","so","some","stop","take","that","the","them","then","there","they","this","three","time","to","two","up","use","very","want","was","we","well","went","were","what","when","where","which","who","will","with","would","write","you","your"
];

const STORAGE_KEY = "sightWordsProgressV1";

const wordEl = document.getElementById("word");
const feedbackEl = document.getElementById("feedback");
const knownBtn = document.getElementById("knownBtn");
const againBtn = document.getElementById("againBtn");
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");
const seenCountEl = document.getElementById("seenCount");
const knownCountEl = document.getElementById("knownCount");
const againCountEl = document.getElementById("againCount");
const sessionModeEl = document.getElementById("sessionMode");

const state = {
  queue: [],
  currentWord: null,
  sessionTotal: Number(sessionModeEl.value),
  seen: 0,
  known: 0,
  again: 0,
  recentMisses: []
};

function loadProgress() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function ensureWordRecord(progress, word) {
  if (!progress[word]) {
    progress[word] = { streak: 0, ease: 2.5, lastSeen: 0, nextDue: 0, misses: 0 };
  }
  return progress[word];
}

function scoreWord(record, now) {
  const dueBoost = Math.max(0, now - (record.nextDue || 0));
  const masteryPenalty = Math.max(0.25, 1.5 - record.streak * 0.12 - (record.ease - 2) * 0.25);
  const missBoost = 1 + Math.min(record.misses * 0.35, 1.8);
  return (dueBoost + 1000) * masteryPenalty * missBoost;
}

function buildQueue() {
  const progress = loadProgress();
  const now = Date.now();

  const weighted = WORDS.map((word) => {
    const record = ensureWordRecord(progress, word);
    return { word, weight: scoreWord(record, now) };
  }).sort((a, b) => b.weight - a.weight);

  const top = weighted.slice(0, Math.min(state.sessionTotal * 2, WORDS.length)).map((x) => x.word);

  // Shuffle top words for variety.
  for (let i = top.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [top[i], top[j]] = [top[j], top[i]];
  }

  state.queue = top;
  saveProgress(progress);
}

function nextWord() {
  if (state.seen >= state.sessionTotal || state.queue.length === 0) {
    endSession();
    return;
  }
  state.currentWord = state.queue.shift();
  wordEl.textContent = state.currentWord;
  wordEl.classList.remove("pulse");
  requestAnimationFrame(() => wordEl.classList.add("pulse"));
}

function updateStats() {
  seenCountEl.textContent = state.seen;
  knownCountEl.textContent = state.known;
  againCountEl.textContent = state.again;
  progressLabel.textContent = `${state.seen} / ${state.sessionTotal}`;
  progressBar.style.width = `${(state.seen / state.sessionTotal) * 100}%`;
}

function respond(knewIt) {
  if (!state.currentWord) return;
  const progress = loadProgress();
  const record = ensureWordRecord(progress, state.currentWord);
  const now = Date.now();

  state.seen += 1;
  record.lastSeen = now;

  if (knewIt) {
    state.known += 1;
    record.streak += 1;
    record.ease = Math.min(3.2, record.ease + 0.12);
    const intervalMinutes = Math.max(5, Math.round(15 * record.ease * (record.streak + 1)));
    record.nextDue = now + intervalMinutes * 60 * 1000;
    feedbackEl.textContent = ["Awesome! 🎉", "Great job! 🌈", "Nice one! ✨"][Math.floor(Math.random() * 3)];
  } else {
    state.again += 1;
    record.streak = 0;
    record.misses += 1;
    record.ease = Math.max(1.3, record.ease - 0.2);
    record.nextDue = now + 2 * 60 * 1000;
    // Put back soon in queue.
    state.queue.splice(Math.min(2, state.queue.length), 0, state.currentWord);
    state.recentMisses.push(state.currentWord);
    feedbackEl.textContent = ["You’ve got this 💪", "Good practice! Try again soon 😊", "Learning in progress 🌱"][Math.floor(Math.random() * 3)];
  }

  saveProgress(progress);
  updateStats();
  nextWord();
}

function endSession() {
  const uniqueMisses = [...new Set(state.recentMisses)].slice(0, 12);
  if (uniqueMisses.length) {
    feedbackEl.textContent = `Session done! Review these: ${uniqueMisses.join(", ")}`;
  } else {
    feedbackEl.textContent = "Session done! Fantastic work! 🥳";
  }
  wordEl.textContent = "✅ Finished";
  state.currentWord = null;
}

function resetSession() {
  state.sessionTotal = Number(sessionModeEl.value);
  state.seen = 0;
  state.known = 0;
  state.again = 0;
  state.recentMisses = [];
  feedbackEl.textContent = "Let’s practice! 👏";
  buildQueue();
  updateStats();
  nextWord();
}

function showReviewMode() {
  const progress = loadProgress();
  const mostMissed = Object.entries(progress)
    .filter(([, v]) => (v.misses || 0) > 0)
    .sort((a, b) => (b[1].misses || 0) - (a[1].misses || 0))
    .slice(0, 15)
    .map(([word]) => word);

  if (!mostMissed.length) {
    feedbackEl.textContent = "No tricky words yet. Keep practicing! 🌟";
    return;
  }

  feedbackEl.textContent = `Tricky words: ${mostMissed.join(", ")}`;
  state.queue = [...mostMissed];
  state.sessionTotal = mostMissed.length;
  state.seen = 0;
  state.known = 0;
  state.again = 0;
  updateStats();
  nextWord();
}

knownBtn.addEventListener("click", () => respond(true));
againBtn.addEventListener("click", () => respond(false));
document.getElementById("endSession").addEventListener("click", endSession);
document.getElementById("resetSession").addEventListener("click", resetSession);
document.getElementById("reviewMode").addEventListener("click", showReviewMode);
sessionModeEl.addEventListener("change", resetSession);

resetSession();
