// Global Variables
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let correctCount = 0;
let wrongCount = 0;
let timer;
const TIME_LIMIT = 15;
let timeLeft = TIME_LIMIT;
let isAnswered = false;

// DOM Elements
const screens = document.querySelectorAll('.screen');
const homeScreen = document.getElementById('home-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');

// Buttons
const startBtn = document.getElementById('start-btn');
const viewLeaderboardHomeBtn = document.getElementById('view-leaderboard-home-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const viewLeaderboardResultBtn = document.getElementById('view-leaderboard-result-btn');
const backHomeBtn = document.getElementById('back-home-btn');
const saveScoreBtn = document.getElementById('save-score-btn');

// Quiz Elements
const categorySelect = document.getElementById('category-select');
const currentCategoryEl = document.getElementById('current-category');
const questionCounterEl = document.getElementById('question-counter');
const timeTextEl = document.getElementById('time-left');
const timerProgressEl = document.getElementById('timer-progress');
const questionTextEl = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const currentScoreEl = document.getElementById('current-score');

// Result Elements
const finalScoreEl = document.getElementById('final-score');
const correctAnswersEl = document.getElementById('correct-answers');
const wrongAnswersEl = document.getElementById('wrong-answers');
const usernameInput = document.getElementById('username-input');
const saveMsg = document.getElementById('save-msg');

// Leaderboard Elements
const leaderboardBody = document.getElementById('leaderboard-body');

// ----------------- Initialization & Navigation -----------------

function switchScreen(screenToActivate) {
    screens.forEach(screen => {
        screen.classList.remove('active');
    });
    screenToActivate.classList.add('active');
}

// Event Listeners
startBtn.addEventListener('click', startQuiz);
viewLeaderboardHomeBtn.addEventListener('click', showLeaderboard);
playAgainBtn.addEventListener('click', () => switchScreen(homeScreen));
viewLeaderboardResultBtn.addEventListener('click', showLeaderboard);
backHomeBtn.addEventListener('click', () => switchScreen(homeScreen));

usernameInput.addEventListener('input', () => {
    saveScoreBtn.disabled = usernameInput.value.trim().length === 0;
});

saveScoreBtn.addEventListener('click', saveScore);

// ----------------- Quiz Logic -----------------

function startQuiz() {
    const selectedCategory = categorySelect.value;
    currentCategoryEl.textContent = selectedCategory;
    
    // Filter & Shuffle Questions
    if (selectedCategory === "All") {
        currentQuestions = [...questionsBank];
    } else {
        currentQuestions = questionsBank.filter(q => q.category === selectedCategory);
    }
    
    // Shuffle
    currentQuestions.sort(() => Math.random() - 0.5);
    // Limit to 10 max
    if (currentQuestions.length > 10) currentQuestions = currentQuestions.slice(0, 10);
    
    // Reset Variables
    currentQuestionIndex = 0;
    score = 0;
    correctCount = 0;
    wrongCount = 0;
    currentScoreEl.textContent = score;
    usernameInput.value = '';
    saveScoreBtn.disabled = true;
    saveMsg.textContent = '';
    
    switchScreen(quizScreen);
    loadQuestion();
}

function loadQuestion() {
    isAnswered = false;
    const currentQ = currentQuestions[currentQuestionIndex];
    
    // Update Header
    questionCounterEl.textContent = `${currentQuestionIndex + 1} / ${currentQuestions.length}`;
    questionTextEl.textContent = currentQ.question;
    
    // Shuffle Options
    const options = [...currentQ.options].sort(() => Math.random() - 0.5);
    
    // Render Options
    optionsContainer.innerHTML = '';
    options.forEach(option => {
        const btn = document.createElement('button');
        btn.classList.add('option-btn');
        btn.innerHTML = `<span>${option}</span>`;
        btn.addEventListener('click', () => selectOption(btn, option, currentQ.answer));
        optionsContainer.appendChild(btn);
    });
    
    startTimer();
}

function startTimer() {
    timeLeft = TIME_LIMIT;
    timeTextEl.textContent = timeLeft;
    const maxOffset = 125;
    timerProgressEl.style.strokeDashoffset = '0';
    timerProgressEl.style.stroke = 'var(--primary-color)';
    
    clearInterval(timer);
    
    timer = setInterval(() => {
        timeLeft--;
        timeTextEl.textContent = timeLeft;
        
        const offset = maxOffset - (timeLeft / TIME_LIMIT) * maxOffset;
        timerProgressEl.style.strokeDashoffset = offset;
        
        if (timeLeft <= 5) {
            timerProgressEl.style.stroke = 'var(--danger-color)';
            timeTextEl.style.color = 'var(--danger-color)';
        } else {
            timeTextEl.style.color = '#fff';
        }
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            handleTimeOut();
        }
    }, 1000);
}

function selectOption(selectedBtn, selectedOption, correctAnswer) {
    if (isAnswered) return;
    isAnswered = true;
    clearInterval(timer);
    
    const allBtns = optionsContainer.querySelectorAll('.option-btn');
    
    // Disable all options
    allBtns.forEach(btn => btn.disabled = true);
    
    if (selectedOption === correctAnswer) {
        selectedBtn.classList.add('correct');
        selectedBtn.innerHTML += `<i class='bx bx-check'></i>`;
        score += 10 + timeLeft; // Bonus for answering quickly
        correctCount++;
        currentScoreEl.textContent = score;
    } else {
        selectedBtn.classList.add('wrong');
        selectedBtn.innerHTML += `<i class='bx bx-x'></i>`;
        wrongCount++;
        
        // Find and highlight correct answer
        allBtns.forEach(btn => {
            if (btn.textContent === correctAnswer) {
                btn.classList.add('correct');
                btn.innerHTML += `<i class='bx bx-check'></i>`;
            }
        });
    }
    
    setTimeout(nextSequence, 1500);
}

function handleTimeOut() {
    isAnswered = true;
    wrongCount++;
    const correctAnswer = currentQuestions[currentQuestionIndex].answer;
    
    const allBtns = optionsContainer.querySelectorAll('.option-btn');
    allBtns.forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === correctAnswer) {
            btn.classList.add('correct');
            btn.innerHTML += `<i class='bx bx-check'></i>`;
        }
    });
    
    setTimeout(nextSequence, 1500);
}

function nextSequence() {
    currentQuestionIndex++;
    if (currentQuestionIndex < currentQuestions.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

// ----------------- Results & Leaderboard -----------------

function showResults() {
    finalScoreEl.textContent = score;
    correctAnswersEl.textContent = correctCount;
    wrongAnswersEl.textContent = wrongCount;
    switchScreen(resultScreen);
}

function saveScore() {
    const name = usernameInput.value.trim();
    if (!name) return;
    
    const newScore = {
        name: name,
        score: score,
        date: new Date().toLocaleDateString()
    };
    
    let highScores = JSON.parse(localStorage.getItem('quizHighScores')) || [];
    highScores.push(newScore);
    highScores.sort((a, b) => b.score - a.score);
    highScores = highScores.slice(0, 50); // Keep top 50
    
    localStorage.setItem('quizHighScores', JSON.stringify(highScores));
    
    saveScoreBtn.disabled = true;
    saveMsg.textContent = 'Score saved successfully!';
    setTimeout(showLeaderboard, 1000);
}

function showLeaderboard() {
    loadLeaderboardData();
    switchScreen(leaderboardScreen);
}

function loadLeaderboardData() {
    const highScores = JSON.parse(localStorage.getItem('quizHighScores')) || [];
    leaderboardBody.innerHTML = '';
    
    if (highScores.length === 0) {
        leaderboardBody.innerHTML = `<tr><td colspan="3" style="text-align: center;">No scores yet. Be the first!</td></tr>`;
        return;
    }
    
    highScores.forEach((entry, index) => {
        const tr = document.createElement('tr');
        // Add icons for top 3
        let rankHtml = `${index + 1}`;
        if (index === 0) rankHtml = `<i class='bx bxs-medal' style='color:#fbbf24'></i>`;
        else if (index === 1) rankHtml = `<i class='bx bxs-medal' style='color:#94a3b8'></i>`;
        else if (index === 2) rankHtml = `<i class='bx bxs-medal' style='color:#b45309'></i>`;
        
        tr.innerHTML = `
            <td>${rankHtml}</td>
            <td>${entry.name}</td>
            <td>${entry.score}</td>
        `;
        leaderboardBody.appendChild(tr);
    });
}
