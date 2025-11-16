// Landing Page Logic

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    setupSmoothScroll();
});

/**
 * Verifica status de autenticação
 */
function checkAuthStatus() {
    if (typeof firebase === 'undefined') return;

    firebase.auth().onAuthStateChanged((user) => {
        const loginBtn = document.getElementById('loginBtn');

        if (user) {
            // Usuário logado - muda botão para "Ir para o Editor"
            loginBtn.textContent = 'Ir para o Editor';
            loginBtn.onclick = () => {
                window.location.href = 'pages/editor.html';
            };
        } else {
            // Usuário não logado
            loginBtn.textContent = 'Entrar';
            loginBtn.onclick = handleLogin;
        }
    });
}

/**
 * Gerencia login
 */
async function handleLogin() {
    try {
        const user = await signInWithGoogle();

        if (user) {
            // Redireciona para o editor
            window.location.href = 'pages/editor.html';
        }
    } catch (error) {
        console.error('Erro no login:', error);
    }
}

/**
 * Login e redireciona para upgrade
 */
async function handleLoginAndUpgrade() {
    try {
        const user = await signInWithGoogle();

        if (user) {
            // Redireciona para o editor com parâmetro de upgrade
            window.location.href = 'pages/editor.html?upgrade=true';
        }
    } catch (error) {
        console.error('Erro no login:', error);
    }
}

/**
 * Configura scroll suave para âncoras
 */
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Animação de scroll reveal
 */
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
        }
    });
}, observerOptions);

// Observa elementos para animação
document.querySelectorAll('.feature-card, .pricing-card, .faq-item').forEach(el => {
    observer.observe(el);
});
