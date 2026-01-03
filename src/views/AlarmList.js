import { state, addAlarm, updateAlarm, deleteAlarm } from '../state.js';
import { generateId, formatTime } from '../utils.js';

export const renderBottomNav = (activeTab = 'Alarm') => {
    const nav = document.createElement('nav');
    nav.className = 'bottom-nav';

    const tabs = [
        { name: 'Alarm', icon: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>' }, // simple clock
        { name: 'World Clock', icon: '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' }, // globe
        { name: 'Stopwatch', icon: '<path d="M10 2h4"></path><path d="M12 14v4"></path><polyline points="12 18 12 22"></polyline><circle cx="12" cy="10" r="8"></circle>' }, // stopwatch
        { name: 'Timer', icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>' } // timer (check)
    ];

    tabs.forEach(tab => {
        const el = document.createElement('div');
        el.className = `nav-item ${tab.name === activeTab ? 'active' : ''}`;
        el.onclick = () => {
            // Only Alarm and Settings (via header elsewhere) are fully implemented views for now
            if (tab.name !== 'Alarm') {
                // Placeholder for other tabs
                alert(`${tab.name} feature coming soon!`);
            }
        };

        el.innerHTML = `
      <div class="nav-icon" style="background-color: ${tab.name === activeTab ? '#7e8ce0' : '#8a8a8a'}; mask-image: url('data:image/svg+xml;utf8,<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${tab.icon}</svg>'); -webkit-mask-image: url('data:image/svg+xml;utf8,<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${tab.icon}</svg>');"></div>
      <span>${tab.name}</span>
    `;
        nav.appendChild(el);
    });

    return nav;
};

export const AlarmList = () => {
    const container = document.createElement('div');
    container.className = 'flex flex-col relative';
    container.style.minHeight = '100vh';
    container.style.padding = '20px 20px 100px 20px'; // padding for bottom nav

    // --- Header ---
    const header = document.createElement('header');
    header.className = 'flex justify-between items-center mb-6';
    header.innerHTML = `
    <div>
        <h2 style="color: var(--text-sec-light); font-size: 0.9rem;">Good Morning</h2>
        <h1 style="font-size: 2rem; font-weight: bold; color: var(--text-main-light);">Alarm Clock</h1>
    </div>
    <div class="neu-btn" style="width: 40px; height: 40px;" id="settings-btn">
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
    </div>
  `;
    container.appendChild(header);

    // --- Alarms Grid ---
    const list = document.createElement('div');
    list.className = 'flex flex-col gap-4';

    const renderList = () => {
        list.innerHTML = '';
        state.alarms.forEach(alarm => {
            const card = document.createElement('div');
            card.className = 'neu-card flex flex-col gap-3';

            const topRow = document.createElement('div');
            topRow.className = 'flex justify-between items-center';

            const timeDisplay = document.createElement('div');
            const formattedTime = formatTime(alarm.time); // Use util
            timeDisplay.innerHTML = `<span style="font-size: 2rem; font-weight: bold; color: ${alarm.isActive ? '#4a4a4a' : '#aaa'};">${formattedTime.split(' ')[0]}</span> <span style="font-size: 1rem; color: ${alarm.isActive ? '#7e8ce0' : '#aaa'};">${formattedTime.split(' ')[1]}</span>`;

            const toggle = document.createElement('div');
            toggle.className = 'neu-btn';
            toggle.style.width = '50px';
            toggle.style.height = '28px';
            toggle.style.borderRadius = '14px';
            toggle.style.justifyContent = 'flex-start';
            toggle.style.padding = '2px';
            toggle.style.background = alarm.isActive ? 'var(--accent-purple)' : 'var(--bg-light)';

            const knob = document.createElement('div');
            knob.style.width = '24px';
            knob.style.height = '24px';
            knob.style.borderRadius = '50%';
            knob.style.background = 'white';
            knob.style.boxShadow = '1px 1px 3px rgba(0,0,0,0.2)';
            knob.style.transform = alarm.isActive ? 'translateX(22px)' : 'translateX(0)';
            knob.style.transition = 'transform 0.3s';

            toggle.appendChild(knob);
            toggle.onclick = () => toggleAlarm(alarm.id, !alarm.isActive);

            topRow.appendChild(timeDisplay);
            topRow.appendChild(toggle);

            const infoRow = document.createElement('div');
            infoRow.style.fontSize = '0.85rem';
            infoRow.style.color = '#8a8a8a';
            infoRow.innerText = 'Medicine: ' + (alarm.label || 'Daily Dose');

            const actionRow = document.createElement('div');
            actionRow.className = 'flex justify-between mt-2 pt-2 gap-3';
            actionRow.style.borderTop = '1px solid rgba(0,0,0,0.05)';

            // Medicine Buttons
            const btnGreen = document.createElement('button');
            btnGreen.className = 'neu-btn';
            btnGreen.style.width = '48%';
            btnGreen.style.height = '40px';
            btnGreen.style.borderRadius = '12px';
            btnGreen.style.color = 'var(--accent-green)';
            btnGreen.innerText = 'Taken';
            btnGreen.onclick = () => handleMedicineLog(alarm.id, 'taken');

            const btnRed = document.createElement('button');
            btnRed.className = 'neu-btn';
            btnRed.style.width = '48%';
            btnRed.style.height = '40px';
            btnRed.style.borderRadius = '12px';
            btnRed.style.color = 'var(--accent-red)';
            btnRed.innerText = 'Skipped';
            btnRed.onclick = () => handleMedicineLog(alarm.id, 'skipped');

            actionRow.appendChild(btnGreen);
            actionRow.appendChild(btnRed);

            card.appendChild(topRow);
            card.appendChild(infoRow);
            card.appendChild(actionRow);
            list.appendChild(card);
        });
    };
    renderList();
    container.appendChild(list);

    // --- Floating Action Button ---
    const fab = document.createElement('div');
    fab.className = 'fab';
    fab.innerHTML = '+';
    fab.onclick = showTimePicker;
    container.appendChild(fab);

    // --- Bottom Nav ---
    container.appendChild(renderBottomNav('Alarm'));

    // --- Helpers ---
    function toggleAlarm(id, active) {
        updateAlarm(id, { isActive: active });
        renderList();
    }

    function handleMedicineLog(id, status) {
        // Logic for logging (visual only toast for now) handled in main/utils, here just trigger
        const msg = status === 'taken' ? 'Medicine Taken logged.' : 'Medicine Skipped logged.';
        const evt = new CustomEvent('medicine-log', { detail: { id, status } });
        window.dispatchEvent(evt);
    }

    function showTimePicker() {
        // Create Modal
        const modal = document.createElement('div');
        modal.style.position = 'fixed';
        modal.style.inset = '0';
        modal.style.background = 'rgba(0,0,0,0.4)';
        modal.style.backdropFilter = 'blur(4px)';
        modal.style.zIndex = '100';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';

        const card = document.createElement('div');
        card.className = 'neu-card';
        card.style.background = '#e0e5ec'; // guarantee light
        card.style.width = '80%';
        card.style.maxWidth = '300px';

        const title = document.createElement('h3');
        title.innerText = 'Set Alarm';
        title.className = 'text-center mb-4 font-bold';

        // Inputs (Hours : Mins  AM/PM)
        const timeRow = document.createElement('div');
        timeRow.className = 'flex justify-center gap-2 mb-6';

        // Simple HTML5 Time input is easiest for "Manual", but user asked for manual adjust
        // Let's do a fast distinct UI: [Input H] : [Input M] [Select AM/PM]

        const hInput = document.createElement('input');
        hInput.type = 'number';
        hInput.min = 1; hInput.max = 12;
        hInput.value = 12;
        hInput.className = 'neu-input text-center';
        hInput.style.width = '60px';

        const mInput = document.createElement('input');
        mInput.type = 'number';
        mInput.min = 0; hInput.max = 59;
        mInput.value = '00';
        mInput.className = 'neu-input text-center';
        mInput.style.width = '60px';

        const ampmSelect = document.createElement('select');
        ampmSelect.className = 'neu-input';
        ampmSelect.style.width = '70px';
        ampmSelect.innerHTML = '<option value="am">AM</option><option value="pm">PM</option>';

        timeRow.appendChild(hInput);
        timeRow.appendChild(document.createTextNode(':'));
        timeRow.appendChild(mInput);
        timeRow.appendChild(ampmSelect);

        const btnRow = document.createElement('div');
        btnRow.className = 'flex justify-between';

        const cancel = document.createElement('button');
        cancel.className = 'neu-btn';
        cancel.innerText = 'Cancel';
        cancel.style.width = '45%';
        cancel.style.borderRadius = '12px';
        cancel.onclick = () => document.body.removeChild(modal);

        const save = document.createElement('button');
        save.className = 'neu-btn';
        save.innerText = 'Save';
        save.style.width = '45%';
        save.style.color = 'var(--accent-purple)'; // text color fix
        save.style.borderRadius = '12px';

        save.onclick = () => {
            let h = parseInt(hInput.value);
            const m = parseInt(mInput.value);
            const ap = ampmSelect.value;

            // Convert to Date object for consistency with state comparison
            // We actually store ISO strings usually, but since repeats are daily, 
            // maybe we just store the Time component. But state uses ISO in example.
            // Let's Create a Date object for "Next Occurrence"

            const now = new Date();
            let setH = h;
            if (ap === 'pm' && h !== 12) setH += 12;
            if (ap === 'am' && h === 12) setH = 0;

            const target = new Date();
            target.setHours(setH, m, 0, 0);

            if (target < now) {
                target.setDate(target.getDate() + 1); // Set for tomorrow if time passed
            }

            addAlarm({
                id: generateId(),
                time: target.toISOString(),
                isActive: true,
                label: 'Medicine'
            });

            renderList();
            document.body.removeChild(modal);
        };

        btnRow.appendChild(cancel);
        btnRow.appendChild(save);

        card.appendChild(title);
        card.appendChild(timeRow);
        card.appendChild(btnRow);
        modal.appendChild(card);
        document.body.appendChild(modal);
    }

    // Event Listeners for Nav
    setTimeout(() => {
        document.getElementById('settings-btn').onclick = () => window.location.hash = '#/settings';
    }, 0);

    return container;
};
