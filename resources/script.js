const views = {
  landing: document.getElementById('landingView'),
  mode: document.getElementById('modeView'),
  app: document.getElementById('appView')
};

const pwd = document.getElementById("pwd");
const strengthBar = document.getElementById("strengthBar");
const scoreText = document.getElementById("scoreText");
const crackTime = document.getElementById("crackTime");
const feedbackMain = document.getElementById("feedbackMain");
const feedbackSub = document.getElementById("feedbackSub");
const breachText = document.getElementById("breachText");
const breachBox = document.getElementById("breachBox");
const breachIcon = document.getElementById("breachIcon");
const resultsArea = document.getElementById("resultsArea");
const advancedToggle = document.getElementById("advancedToggle");
const consoleOut = document.getElementById("consoleOut");
const advGuesses = document.getElementById("advGuesses");
const modeBadge = document.getElementById("modeBadge");

const themeBtn = document.getElementById('themeToggle');
const sunIcon = document.querySelector('.sun-icon');
const moonIcon = document.querySelector('.moon-icon');

let currentMode = 'simple';

document.getElementById('startBtn').addEventListener('click', () => switchView('mode'));

function startApp(mode) {
  currentMode = mode;
  modeBadge.textContent = mode.charAt(0).toUpperCase() + mode.slice(1) + " Mode";
  
  if (mode === 'advanced') {
    advancedToggle.classList.remove('hidden');
  } else {
    advancedToggle.classList.add('hidden');
  }
  
  pwd.value = ""; 
  resultsArea.classList.add('hidden'); 
  switchView('app');
}

function goHome() {
  switchView('landing');
  pwd.value = "";
}

function switchView(name) {
  Object.values(views).forEach(el => el.classList.remove('active'));
  setTimeout(() => {
    Object.values(views).forEach(el => el.classList.add('hidden'));
    views[name].classList.remove('hidden');
    setTimeout(() => views[name].classList.add('active'), 10);
  }, 300);
}

themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('light-mode');
  
  if (document.body.classList.contains('light-mode')) {
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
  } else {
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
  }
});

pwd.addEventListener("input", () => {
  const val = pwd.value;
  if (!val) {
    resultsArea.classList.add('hidden');
    return;
  }
  resultsArea.classList.remove('hidden');
  
  const result = zxcvbn(val);
  updateUI(result, val);
});

async function updateUI(result, password) {
  const score = result.score;
  
  const colors = ["#ff453a", "#ff453a", "#ffd60a", "#32d74b", "#32d74b"];
  const width = (score + 1) * 20;
  
  strengthBar.style.width = `${width}%`;
  strengthBar.style.backgroundColor = colors[score];

  const labels = ["Very Weak", "Weak", "Fair", "Strong", "Excellent"];
  scoreText.textContent = labels[score];
  scoreText.style.color = colors[score];
  
  crackTime.textContent = result.crack_times_display.offline_slow_hashing_1e4_per_second;
  
  if (score === 4) {
    feedbackMain.textContent = "Outstanding! 🔒";
    feedbackSub.textContent = "This is a top-tier password. It is complex and highly resistant to guessing.";
  } else {
    feedbackMain.textContent = result.feedback.warning || "Needs Improvement";
    feedbackSub.innerHTML = getDetailedFeedback(result);
  }

  if (currentMode === 'advanced') {
    advGuesses.textContent = result.guesses_log10.toFixed(2);
    consoleOut.textContent = JSON.stringify(result.sequence, null, 2);
  }

  checkBreach(password);
}

function getDetailedFeedback(result) {
  const issues = [];
  const pwd = result.password;

  result.sequence.forEach(match => {
    const token = match.token;
    
    if (match.pattern === 'repeat') {
      issues.push(`Repeats like <b>"${token}"</b> are predictable.`);
    }
    else if (match.pattern === 'sequence') {
      issues.push(`Sequences like <b>"${token}"</b> are easy to guess.`);
    }
    else if (match.pattern === 'spatial') {
      issues.push(`Keyboard patterns like <b>"${token}"</b> are weak.`);
    }
    else if (match.pattern === 'date') {
      issues.push(`<b>"${token}"</b> looks like a date. Avoid using birthdays or years.`);
    }
    else if (match.pattern === 'dictionary') {
      if (match.dictionary_name === 'passwords') {
        issues.push(`<b>"${token}"</b> is in the top 100 most common passwords.`);
      } else if (['male_names', 'female_names', 'surnames'].includes(match.dictionary_name)) {
        issues.push(`Avoid using names like <b>"${token}"</b>.`);
      } else if (match.token.length > 3) {
        issues.push(`<b>"${token}"</b> is a common dictionary word.`);
      }
    }
  });

  if (issues.length > 0) {
    return issues.slice(0, 2).join("<br>");
  }

  const missing = [];
  if (!/[a-z]/.test(pwd)) missing.push("lowercase letters");
  if (!/[A-Z]/.test(pwd)) missing.push("uppercase letters");
  if (!/[0-9]/.test(pwd)) missing.push("numbers");
  if (!/[^A-Za-z0-9]/.test(pwd)) missing.push("symbols");

  if (missing.length > 0) {
    return "Try adding " + missing.join(", ") + ".";
  }

  return "Try making your password longer or more random.";
}

async function checkBreach(password) {
  breachBox.className = "status-box neutral";
  breachText.textContent = "Checking databases...";
  breachIcon.textContent = "⏳";

  try {
    const sha = new jsSHA("SHA-1", "TEXT");
    sha.update(password);
    const hash = sha.getHash("HEX").toUpperCase();
    const prefix = hash.substring(0, 5);
    const suffix = hash.substring(5);

    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    const text = await res.text();
    
    const match = text.split('\n').find(line => line.startsWith(suffix));
    
    if (match) {
      const count = match.split(':')[1].trim();
      breachBox.className = "status-box danger";
      breachText.textContent = `Compromised! Found in ${parseInt(count).toLocaleString()} breaches.`;
      breachIcon.textContent = "⚠️";
    } else {
      breachBox.className = "status-box safe";
      breachText.textContent = "Safe. No data breaches found.";
      breachIcon.textContent = "✅";
    }

  } catch (e) {
    breachText.textContent = "Error checking breach status.";
  }
}