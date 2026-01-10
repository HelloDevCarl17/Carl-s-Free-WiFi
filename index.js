'use strict';

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, get } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        console.log('Service Worker registered:', registration.scope);
      })
      .catch((error) => {
        console.log('Service Worker registration failed:', error);
      });
  });
}

const firebaseConfig = {
  apiKey: "AIzaSyAaZ0edelyKCcgdVa9BJD_EsU-mlnhWHS0",
  authDomain: "reze-48554.firebaseapp.com",
  databaseURL: "https://reze-48554-default-rtdb.asia-southeast1.firebasedatabase.app/",
  projectId: "reze-48554",
  storageBucket: "reze-48554.firebasestorage.app",
  messagingSenderId: "135852050527",
  appId: "1:135852050527:web:e0143c4d55e4b165a573ea",
  measurementId: "G-BNHVZZJQ1W"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const form = document.getElementById('loginForm');
const tokenInput = document.getElementById('token');
const passwordInput = document.getElementById('password');
const errorMsg = document.getElementById('errorMsg');
const overlay = document.getElementById('loadingOverlay');
const logo = document.getElementById('loadingLogo');
const loadingText = document.getElementById('loadingText');
const toggleBtn = document.getElementById('toggleBtn');
const iconShow = document.getElementById('iconShow');
const iconHide = document.getElementById('iconHide');
const mainLogo = document.getElementById('mainLogo');

function togglePassword() {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    iconShow.classList.toggle('hidden');
    iconHide.classList.toggle('hidden');
    toggleBtn.setAttribute('aria-pressed', !isPassword);
}

function animateLogo() {
    mainLogo.style.transform = 'scale(1.12)';
    setTimeout(() => {
        mainLogo.style.transform = '';
    }, 300);
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const token = tokenInput.value.trim();
    const password = passwordInput.value.trim();
    
    if (!token || !password) {
        showError('Please fill in all fields.');
        return;
    }
    
    try {
        const userRef = ref(database, `users/${token}`);
        const snapshot = await get(userRef);
        
        if (snapshot.exists()) {
            const userData = snapshot.val();
            
            if (userData.password === password) {
                const loginTime = Date.now();
                
                const userSession = JSON.stringify({
                    token,
                    ip: userData.ip,
                    mac: userData.mac,
                    timeInSeconds: userData.timeInSeconds,
                    loginTime: loginTime,
                    paused: false,
                    pausedAt: null,
                    accumulatedPausedTime: 0
                });
                
                try {
                    localStorage.setItem('wifiUser', userSession);
                } catch (storageError) {
                    console.error('Storage error:', storageError);
                }
                
                overlay.classList.add('active');
                overlay.setAttribute('aria-busy', 'true');
                logo.classList.add('spinning');
                loadingText.classList.add('blink');
                
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 3000);
            } else {
                showError('Incorrect token or password. Please try again.');
            }
        } else {
            showError('Incorrect token or password. Please try again.');
        }
    } catch (error) {
        console.error('Login error:', error);
        showError('Connection error. Please try again.');
    }
}

function showError(message) {
    tokenInput.style.background = 'linear-gradient(rgba(249, 248, 253, 0.7), rgba(249, 248, 253, 0.7)) padding-box, linear-gradient(135deg, rgba(255, 123, 165, 0.5), rgba(255, 123, 165, 0.5)) border-box';
    passwordInput.style.background = 'linear-gradient(rgba(249, 248, 253, 0.7), rgba(249, 248, 253, 0.7)) padding-box, linear-gradient(135deg, rgba(255, 123, 165, 0.5), rgba(255, 123, 165, 0.5)) border-box';
    errorMsg.textContent = message;
    errorMsg.classList.add('show');
    tokenInput.classList.add('shake');
    passwordInput.classList.add('shake');
    
    setTimeout(() => {
        tokenInput.classList.remove('shake');
        passwordInput.classList.remove('shake');
    }, 500);
}

function clearError() {
    if (errorMsg.classList.contains('show')) {
        tokenInput.style.background = '';
        passwordInput.style.background = '';
        errorMsg.classList.remove('show');
        errorMsg.textContent = '';
    }
}

toggleBtn.addEventListener('click', togglePassword);
mainLogo.addEventListener('click', animateLogo);
form.addEventListener('submit', handleSubmit);
tokenInput.addEventListener('input', clearError);
passwordInput.addEventListener('input', clearError);