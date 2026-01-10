'use strict';

const ipEl = document.getElementById('ip');
const macEl = document.getElementById('mac');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const pauseBtn = document.getElementById('pauseBtn');
const portalBtn = document.getElementById('portalBtn');
const mainLogo = document.getElementById('mainLogo');
const overlay = document.getElementById('loadingOverlay');
const logo = document.getElementById('loadingLogo');
const loadingText = document.getElementById('loadingText');

let timerState = {
    totalTimeSeconds: 0,
    remainingSeconds: 0,
    paused: false,
    pausedAt: null,
    accumulatedPausedTime: 0,
    lastUpdateTime: null,
    interval: null
};

function saveTimerState() {
    try {
        const data = localStorage.getItem('wifiUser');
        if (!data) return;
        
        const user = JSON.parse(data);
        const now = Date.now();
        
        user.timeInSeconds = timerState.remainingSeconds;
        user.paused = timerState.paused;
        user.pausedAt = timerState.pausedAt;
        user.accumulatedPausedTime = timerState.accumulatedPausedTime;
        user.lastUpdateTime = now;
        
        localStorage.setItem('wifiUser', JSON.stringify(user));
    } catch (e) {
        console.error('Error saving timer state:', e);
    }
}

function loadTimerState() {
    const data = localStorage.getItem('wifiUser');
    
    if (!data) {
        window.location.href = 'index.html';
        return false;
    }
    
    try {
        const user = JSON.parse(data);
        const now = Date.now();
        
        timerState.totalTimeSeconds = user.timeInSeconds || 0;
        timerState.paused = user.paused || false;
        timerState.pausedAt = user.pausedAt || null;
        timerState.accumulatedPausedTime = user.accumulatedPausedTime || 0;
        timerState.lastUpdateTime = user.lastUpdateTime || user.loginTime || now;
        
        if (timerState.paused) {
            timerState.remainingSeconds = user.timeInSeconds || 0;
        } else {
            const elapsedSinceUpdate = Math.floor((now - timerState.lastUpdateTime) / 1000);
            const effectiveRemaining = (user.timeInSeconds || 0) - elapsedSinceUpdate;
            timerState.remainingSeconds = Math.max(0, effectiveRemaining);
        }
        
        if (timerState.remainingSeconds === 0 && !timerState.paused) {
            handleTimeExpired();
            return false;
        }
        
        ipEl.textContent = user.ip || '---';
        macEl.textContent = user.mac || '---';
        
        updateTimerDisplay();
        
        if (timerState.paused) {
            pauseBtn.textContent = 'Resume Time';
            pauseBtn.classList.add('paused');
            pauseBtn.setAttribute('aria-pressed', 'true');
        }
        
        return true;
    } catch (e) {
        console.error('Error loading timer state:', e);
        localStorage.removeItem('wifiUser');
        window.location.href = 'index.html';
        return false;
    }
}

function updateTimerDisplay() {
    const hrs = Math.floor(timerState.remainingSeconds / 3600);
    const mins = Math.floor((timerState.remainingSeconds % 3600) / 60);
    const secs = timerState.remainingSeconds % 60;
    
    hoursEl.textContent = hrs;
    minutesEl.textContent = mins;
    secondsEl.textContent = secs;
    
    const timerBoxes = document.querySelectorAll('.timer-box');
    
    if (timerState.remainingSeconds <= 60 && timerState.remainingSeconds > 0) {
        timerBoxes.forEach(box => {
            box.style.background = 'linear-gradient(rgba(255, 123, 165, 0.14), rgba(255, 123, 165, 0.14)) padding-box, linear-gradient(135deg, rgba(255, 123, 165, 0.45), rgba(255, 123, 165, 0.45)) border-box';
            box.style.animation = 'pulse 0.95s ease-in-out infinite';
        });
    } else {
        timerBoxes.forEach(box => {
            box.style.background = '';
            box.style.animation = '';
        });
    }
}

function startTimer() {
    if (timerState.interval) {
        clearInterval(timerState.interval);
    }
    
    timerState.interval = setInterval(() => {
        if (!timerState.paused && timerState.remainingSeconds > 0) {
            timerState.remainingSeconds--;
            timerState.lastUpdateTime = Date.now();
            updateTimerDisplay();
            
            if (timerState.remainingSeconds % 5 === 0) {
                saveTimerState();
            }
            
            if (timerState.remainingSeconds === 0) {
                handleTimeExpired();
            }
        }
    }, 1000);
}

function handleTimeExpired() {
    if (timerState.interval) {
        clearInterval(timerState.interval);
    }
    localStorage.removeItem('wifiUser');
    alert('Your time has expired. Thank you for using Carl\'s Free WiFi!');
    window.location.href = 'index.html';
}

function togglePause() {
    const now = Date.now();
    
    timerState.paused = !timerState.paused;
    
    if (timerState.paused) {
        timerState.pausedAt = now;
        pauseBtn.textContent = 'Resume Time';
        pauseBtn.classList.add('paused');
    } else {
        if (timerState.pausedAt) {
            const pauseDuration = Math.floor((now - timerState.pausedAt) / 1000);
            timerState.accumulatedPausedTime += pauseDuration;
        }
        timerState.pausedAt = null;
        timerState.lastUpdateTime = now;
        pauseBtn.textContent = 'Pause Time';
        pauseBtn.classList.remove('paused');
    }
    
    pauseBtn.setAttribute('aria-pressed', timerState.paused);
    saveTimerState();
    
    pauseBtn.style.transform = 'scale(1.025)';
    setTimeout(() => {
        pauseBtn.style.transform = '';
    }, 180);
}

function navigateToMain() {
    saveTimerState();
    overlay.classList.add('active');
    overlay.setAttribute('aria-busy', 'true');
    logo.classList.add('spinning');
    loadingText.classList.add('blink');
    
    setTimeout(() => {
        window.location.href = 'main.html';
    }, 2700);
}

function animateLogo() {
    mainLogo.style.transform = 'scale(1.1)';
    setTimeout(() => {
        mainLogo.style.transform = '';
    }, 280);
}

function addClickEffect(element) {
    element.classList.add('clicked');
    setTimeout(() => {
        element.classList.remove('clicked');
    }, 360);
}

document.querySelectorAll('.info-item').forEach(item => {
    item.addEventListener('click', () => addClickEffect(item));
});

document.querySelectorAll('.timer-box').forEach(box => {
    box.addEventListener('click', () => addClickEffect(box));
});

document.querySelectorAll('.rate').forEach(rate => {
    rate.addEventListener('click', () => addClickEffect(rate));
});

mainLogo.addEventListener('click', animateLogo);
pauseBtn.addEventListener('click', togglePause);
portalBtn.addEventListener('click', navigateToMain);

window.addEventListener('beforeunload', () => {
    if (timerState.interval) {
        clearInterval(timerState.interval);
    }
    saveTimerState();
});

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        if (loadTimerState()) {
            startTimer();
        }
    }
});

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        if (loadTimerState()) {
            if (!timerState.paused) {
                startTimer();
            }
        }
    } else {
        saveTimerState();
    }
});

if (loadTimerState()) {
    startTimer();
}