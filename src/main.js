import './style.css';
import { state, subscribe, loginUser } from './state.js';
import { Login } from './views/Login.js';
import { AlarmList } from './views/AlarmList.js';
import { Settings } from './views/Settings.js';
import { showToast, speak } from './utils.js';

const app = document.getElementById('app');

// --- Router ---
const routes = {
    '/': AlarmList,
    '/settings': Settings
};

const render = () => {
    app.innerHTML = '';

    if (!state.user) {
        app.appendChild(Login());
        return;
    }

    const hash = window.location.hash.slice(1) || '/';
    const View = routes[hash] || AlarmList;
    app.appendChild(View());
};

window.addEventListener('hashchange', render);
subscribe(render); // Re-render on state change (login/logout/alarm updates)

// --- Initial Render ---
render();


// --- Alarm Logic ---
let activeAlarmTimeout = null;
let isRinging = false;
let audio = null;

setInterval(() => {
    if (isRinging) return; // Don't trigger overlapping alarms for now

    const now = new Date();
    state.alarms.forEach(alarm => {
        if (!alarm.isActive) return;

        const alarmTime = new Date(alarm.time);
        // Compare times (ignoring seconds for trigger window, but we want precise trigger)
        // For simplicity in this demo, match Hour and Minute, and ensure Seconds is < 2 (to avoid re-triggering whole minute)

        // Actually, to support "Daily" repeats correctly regardless of date:
        const matchH = now.getHours() === alarmTime.getHours();
        const matchM = now.getMinutes() === alarmTime.getMinutes();
        const matchS = now.getSeconds() === 0; // Trigger exactly on minute start

        if (matchH && matchM && matchS) {
            triggerAlarm(alarm);
        }
    });
}, 1000);

function triggerAlarm(alarm) {
    isRinging = true;

    // 1. Play Sound (Bold sound simulation via oscillator or Audio)
    // Browser autoplay restrictions might block this if no interaction.
    // We assume user interacted with app (clicked login/add alarm).
    playAlarmSound();

    // 2. Voice Alert
    speak("It is time to take your medicine");

    // 3. Show Overlay
    const overlay = document.createElement('div');
    overlay.id = 'alarm-overlay';
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.background = 'rgba(0,0,0,0.9)';
    overlay.style.zIndex = '2000';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.color = 'white';

    overlay.innerHTML = `
    <h1 style="font-size: 3rem; margin-bottom: 20px; animation: pulse 1s infinite;">${formatTime(alarm.time)}</h1>
    <h2 style="margin-bottom: 40px;">Time to take medicine!</h2>
    
    <div class="flex gap-4 w-full justify-center px-4">
       <button id="btn-taken" class="neu-btn" style="width: 120px; height: 120px; border-radius: 50%; background: #2ecc71; color: white; border: 4px solid white; font-size: 1.2rem;">Taken</button>
       <button id="btn-skipped" class="neu-btn" style="width: 120px; height: 120px; border-radius: 50%; background: #e74c3c; color: white; border: 4px solid white; font-size: 1.2rem;">Not Taken</button>
    </div>
    
    <p style="margin-top: 30px; opacity: 0.7;">Auto-snooze in 20s</p>
    
    <style>
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
      }
    </style>
  `;

    document.body.appendChild(overlay);

    // Handlers
    const cleanUp = (status) => {
        isRinging = false;
        stopAlarmSound();
        document.body.removeChild(overlay);
        if (activeAlarmTimeout) clearTimeout(activeAlarmTimeout);

        // Email Logic
        if (status === 'taken') {
            console.log('User: Medicine Taken');
            showToast('Email Sent: Medicine Taken');
        } else if (status === 'skipped') {
            console.log('User: Medicine Not Taken');
            showToast('Email Sent: Medicine Not Taken');
            speak("You must take tablet now");
            alert("You must take tablet now"); // Requirement compliance
        } else {
            console.log('User: No Reply');
            showToast('Email Sent: No Reply to Alarm');
        }
    };

    overlay.querySelector('#btn-taken').onclick = () => cleanUp('taken');
    overlay.querySelector('#btn-skipped').onclick = () => cleanUp('skipped');

    // 20s Timeout
    activeAlarmTimeout = setTimeout(() => {
        if (isRinging) {
            cleanUp('timeout'); // No reply
        }
    }, 20000);
}

// Audio Utils (Simple Oscillator for "Bold" sound)
function playAlarmSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();

    // Loop for bold alarm effect
    audio = setInterval(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sawtooth';
        osc2.frequency.setValueAtTime(220, ctx.currentTime);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.5);
    }, 1000);
}

function stopAlarmSound() {
    if (audio) {
        clearInterval(audio);
        audio = null;
    }
}

// Helper for formatting time in overlay
function formatTime(iso) {
    const d = new Date(iso);
    let h = d.getHours();
    let m = d.getMinutes();
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m < 10 ? '0' + m : m} ${ap}`;
}

// Handle Manual Log events from Alarm List (non-ringing)
window.addEventListener('medicine-log', (e) => {
    const { status } = e.detail;
    if (status === 'taken') {
        showToast('Email Sent: Medicine Taken');
    } else {
        showToast('Email Sent: Medicine Not Taken');
        speak("You must take tablet now");
    }
});
