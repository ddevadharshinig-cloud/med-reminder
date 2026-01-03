import { loginUser } from '../state.js';

export const Login = () => {
    const container = document.createElement('div');
    container.className = 'flex flex-col items-center justify-center p-4';
    container.style.height = '100vh';

    const card = document.createElement('div');
    card.className = 'neu-card flex flex-col items-center';
    card.style.width = '100%';
    card.style.maxWidth = '320px';

    const title = document.createElement('h1');
    title.innerText = 'Welcome Back';
    title.className = 'mb-4 font-bold';
    title.style.fontSize = '1.5rem';
    title.style.color = '#7e8ce0';

    const input = document.createElement('input');
    input.type = 'email';
    input.placeholder = 'Enter your email';
    input.className = 'neu-input mb-4';

    const btn = document.createElement('button');
    btn.className = 'neu-btn';
    btn.style.width = '60px';
    btn.style.height = '60px';
    btn.style.borderRadius = '50%';
    btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    btn.onclick = () => {
        if (input.value) {
            loginUser(input.value);
        }
    };

    card.appendChild(title);
    card.appendChild(input);
    card.appendChild(btn);
    container.appendChild(card);

    return container;
};
