const PING_URL = 'https://sb-film.skillbox.cc/ping';
const PING_INTERVAL = 5000;
const SLOW_DELAY = 500;
const ABORT_DELAY = 1000;

const messages = {
    error: 'Неполадки с сетью',
    slow: 'Медленное соединение'
};

const loginForm = document.querySelector('.login-form');
const notice = document.querySelector('.network-notice');

const showNotice = (type) => {
    notice.classList.remove(...Object.keys(messages));
    notice.classList.add(type);
    notice.textContent = messages[type];
    notice.style.display = 'block';
};

const checkNetwork = async () => {
    let isSlow = false;

    const controller = new AbortController();

    const slowTimer = setTimeout(() => {
        isSlow = true;
        showNotice('slow');
    }, SLOW_DELAY);

    const abortTimer = setTimeout(() => controller.abort(), ABORT_DELAY);

    try {
        const response = await fetch(PING_URL, { method: 'POST', signal: controller.signal });

        if (!response.ok) {
            throw new Error(`Ping failed: ${response.status}`);
        }

        if (!isSlow) {
            notice.style.display = 'none';
        }
    } catch (error) {
        showNotice('error');
        console.error(error);
    } finally {
        clearTimeout(slowTimer);
        clearTimeout(abortTimer);
    }
};

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = Object.fromEntries(new FormData(loginForm));
    localStorage.setItem('user', JSON.stringify(user));
});

checkNetwork();
setInterval(checkNetwork, PING_INTERVAL);
