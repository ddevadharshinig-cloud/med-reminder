import { toggleTheme, state } from '../state.js';
import { renderBottomNav } from './AlarmList.js'; // Circular ref but okay for simple vanilla, or extract Nav

export const Settings = () => {
    // Enforce Dark Mode on Mount for this screen specifically as requested "Dark mode settings screen"
    // But user might want to switch back. For now, let's respect global theme but style it as "Dark Settings" 
    // The requirement says "Design a modern Android settings screen... with a dark mode theme".
    // So this screen should probably ALWAYS be dark or toggle the app to dark.

    const container = document.createElement('div');
    container.className = 'flex flex-col p-4';
    container.style.minHeight = '100vh';
    container.style.backgroundColor = 'var(--bg-dark)'; // Force dark bg for this screen style
    container.style.color = 'white';

    // --- Header ---
    const header = document.createElement('header');
    header.className = 'flex items-center mb-4';
    header.innerHTML = `
    <div style="width: 24px; margin-right: 16px;">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
    </div>
    <h1 style="font-size: 1.25rem; font-weight: 600;">Sounds and Vibration</h1>
  `;
    // Back button acts as navigation to Home
    header.querySelector('div').onclick = () => window.location.hash = '#/';
    container.appendChild(header);

    // --- Card 1: Sound ---
    const createCard = (title, items) => {
        const card = document.createElement('div');
        card.className = 'dark-card';
        if (title) {
            const h3 = document.createElement('h3');
            h3.innerText = title;
            h3.style.marginBottom = '12px';
            h3.style.fontSize = '0.9rem';
            h3.style.color = 'var(--text-sec-dark)';
            card.appendChild(h3);
        }

        items.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'flex justify-between items-center';
            row.style.padding = '12px 0';
            if (idx !== items.length - 1) row.style.borderBottom = '1px solid var(--divider-dark)';

            const textCol = document.createElement('div');
            textCol.innerHTML = `
        <div style="font-size: 1rem; margin-bottom: 4px;">${item.label}</div>
        ${item.sub ? `<div style="font-size: 0.85rem; color: var(--accent-blue-dark);">${item.sub}</div>` : ''}
      `;

            row.appendChild(textCol);

            if (item.type === 'toggle') {
                const toggle = document.createElement('div'); // Mock toggle
                toggle.style.width = '40px';
                toggle.style.height = '20px';
                toggle.style.backgroundColor = item.checked ? 'var(--accent-blue-dark)' : '#555';
                toggle.style.borderRadius = '20px';
                toggle.style.position = 'relative';

                const knob = document.createElement('div');
                knob.style.width = '16px';
                knob.style.height = '16px';
                knob.style.backgroundColor = 'white';
                knob.style.borderRadius = '50%';
                knob.style.position = 'absolute';
                knob.style.top = '2px';
                knob.style.left = item.checked ? '22px' : '2px';
                toggle.appendChild(knob);

                if (item.action) toggle.onclick = item.action;
                row.appendChild(toggle);
            }

            card.appendChild(row);
        });
        return card;
    };

    container.appendChild(createCard(null, [
        { label: 'Vibrate while ringing', type: 'toggle', checked: true }
    ]));

    container.appendChild(createCard(null, [
        { label: 'Ringtone', sub: 'Galaxy Bells' },
        { label: 'Notification sound', sub: 'Spaceline' },
        { label: 'System sound', sub: 'Galaxy' },
        { label: 'Volume' }
    ]));

    container.appendChild(createCard('Vibration', [
        { label: 'Call vibration', sub: 'Basic call' },
        { label: 'Notification vibration', sub: 'Ticktock' },
        { label: 'System vibration', sub: 'Basic' },
        { label: 'Vibration intensity' }
    ]));

    // Theme Toggle Special
    const themeCard = createCard('App Theme', [
        {
            label: 'Dark Mode',
            type: 'toggle',
            checked: state.theme === 'dark',
            action: () => toggleTheme(state.theme === 'dark' ? 'light' : 'dark')
        }
    ]);
    container.appendChild(themeCard);

    return container;
};
