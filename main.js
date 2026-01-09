'use strict';

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, push, serverTimestamp, get } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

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

let app, database;

try {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app);
} catch (error) {
    console.error('Firebase initialization error:', error);
}

const header = document.querySelector('header');
const mobileMenu = document.querySelector('.mobile-menu');
const navLinks = document.querySelector('.nav-links');
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const submitButton = document.getElementById('submitButton');
const profileImage = document.querySelector('.profile-image');

function toggleMenu() {
    const isActive = navLinks.classList.toggle('active');
    mobileMenu.setAttribute('aria-expanded', isActive);
}

function closeMenu() {
    navLinks.classList.remove('active');
    mobileMenu.setAttribute('aria-expanded', 'false');
}

mobileMenu.addEventListener('click', toggleMenu);

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('nav')) {
        closeMenu();
    }
});

let lastScrollY = window.pageYOffset;

window.addEventListener('scroll', () => {
    const currentScrollY = window.pageYOffset;
    
    if (currentScrollY > 20) {
        header.style.background = 'linear-gradient(135deg, rgba(253, 252, 255, 0.92) 0%, rgba(249, 248, 253, 0.92) 100%)';
        header.style.borderBottomColor = 'rgba(107, 127, 232, 0.3)';
    } else {
        header.style.background = 'linear-gradient(135deg, rgba(253, 252, 255, 0.85) 0%, rgba(249, 248, 253, 0.85) 100%)';
        header.style.borderBottomColor = 'rgba(107, 127, 232, 0.18)';
    }
    
    lastScrollY = currentScrollY;
}, { passive: true });

const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px 0px -100px 0px'
};

const fadeInObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            
            if (entry.target.querySelector('.stat-value')) {
                const statValues = entry.target.querySelectorAll('.stat-value');
                statValues.forEach(stat => animateCounter(stat));
            }
            
            fadeInObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.about-card, .step-box, .value-item, .contact-info, .contact-form').forEach(el => {
    fadeInObserver.observe(el);
});

const heroStatsContainer = document.querySelector('.hero-stats');
if (heroStatsContainer) {
    fadeInObserver.observe(heroStatsContainer);
}

function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2200;
    const frameRate = 1000 / 60;
    const totalFrames = Math.round(duration / frameRate);
    
    let current = 0;
    let frame = 0;

    const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

    const updateCounter = () => {
        frame++;
        const progress = easeOutQuart(frame / totalFrames);
        current = Math.floor(target * progress);
        
        if (frame < totalFrames) {
            element.textContent = current.toLocaleString();
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target.toLocaleString();
        }
    };

    requestAnimationFrame(updateCounter);
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const target = document.querySelector(targetId);
        if (!target) return;
        
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = targetPosition - headerHeight - 10;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
        
        closeMenu();
    });
});

function getPhilippineDateTime() {
    const now = new Date();
    
    const dateOptions = { 
        timeZone: 'Asia/Manila',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        weekday: 'long'
    };
    
    const timeOptions = { 
        timeZone: 'Asia/Manila',
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit', 
        hour12: true 
    };
    
    const phOptions = {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    
    return {
        date: now.toLocaleDateString('en-PH', dateOptions),
        time: now.toLocaleTimeString('en-PH', timeOptions),
        fullDateTime: now.toLocaleString('en-PH', phOptions)
    };
}

async function getUserToken() {
    try {
        const userData = localStorage.getItem('wifiUser');
        if (userData) {
            const user = JSON.parse(userData);
            return user.token || null;
        }
    } catch (error) {
        console.error('Error reading user token:', error);
    }
    return null;
}

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        formFeedback.style.display = 'none';
        formFeedback.className = 'form-message';
        
        const originalText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'Sending...';
        
        const userName = document.getElementById('userName').value.trim();
        const userMessage = document.getElementById('userMessage').value.trim();
        
        if (!userName || !userMessage) {
            formFeedback.className = 'form-message error';
            formFeedback.textContent = 'Please fill in all fields.';
            formFeedback.style.display = 'block';
            submitButton.disabled = false;
            submitButton.textContent = originalText;
            return;
        }
        
        const phDateTime = getPhilippineDateTime();
        const userToken = await getUserToken();
        
        const formData = {
            name: userName,
            message: userMessage,
            timestamp: serverTimestamp(),
            date: phDateTime.date,
            time: phDateTime.time,
            fullDateTime: phDateTime.fullDateTime
        };

        if (userToken) {
            formData.userToken = userToken;
            
            try {
                const userRef = ref(database, `users/${userToken}`);
                const snapshot = await get(userRef);
                if (snapshot.exists()) {
                    const userData = snapshot.val();
                    formData.userIp = userData.ip || 'N/A';
                    formData.userMac = userData.mac || 'N/A';
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
            }
        }

        try {
            const messagesRef = ref(database, 'messages');
            await push(messagesRef, formData);
            
            formFeedback.className = 'form-message success';
            formFeedback.textContent = 'Thank you! Your message has been sent successfully.';
            formFeedback.style.display = 'block';
            contactForm.reset();
            
            setTimeout(() => {
                formFeedback.style.display = 'none';
            }, 5000);
            
        } catch (error) {
            console.error('Submission error:', error);
            formFeedback.className = 'form-message error';
            formFeedback.textContent = 'Something went wrong. Please try again later.';
            formFeedback.style.display = 'block';
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });
}

if (profileImage) {
    profileImage.addEventListener('click', () => {
        profileImage.style.transform = 'scale(1.12)';
        setTimeout(() => {
            profileImage.style.transform = '';
        }, 400);
    });
}

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        closeMenu();
    }
});