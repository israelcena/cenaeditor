// Sistema de Autenticação
// Gerencia login, logout e verificação de usuário

let currentUser = null;
let db = null;

// Inicializa Firebase Auth e Firestore
document.addEventListener('DOMContentLoaded', function() {
    if (typeof firebase !== 'undefined') {
        db = firebase.firestore();

        // Monitor de autenticação
        firebase.auth().onAuthStateChanged(async (user) => {
            if (user) {
                currentUser = user;
                await checkAndCreateUser(user);
                await checkSubscriptionStatus();
            } else {
                currentUser = null;
                // Redireciona para home se não estiver logado e estiver na página do editor
                if (window.location.pathname.includes('editor.html')) {
                    window.location.href = '../index.html';
                }
            }
        });
    }
});

/**
 * Login com Google
 */
async function signInWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();

    try {
        const result = await firebase.auth().signInWithPopup(provider);
        const user = result.user;

        console.log('Login bem-sucedido:', user.email);

        // Verifica e cria/atualiza registro do usuário
        await checkAndCreateUser(user);

        // Verifica status da assinatura
        await checkSubscriptionStatus();

        return user;
    } catch (error) {
        console.error('Erro no login:', error);
        alert('Erro ao fazer login: ' + error.message);
        return null;
    }
}

/**
 * Logout
 */
async function signOut() {
    try {
        await firebase.auth().signOut();
        window.location.href = '../index.html';
    } catch (error) {
        console.error('Erro no logout:', error);
        alert('Erro ao fazer logout: ' + error.message);
    }
}

/**
 * Verifica se o usuário existe no Firestore, se não, cria um novo registro
 */
async function checkAndCreateUser(user) {
    const userRef = db.collection('users').doc(user.uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
        // Cria novo usuário com plano FREE
        await userRef.set({
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            plan: 'FREE',
            subscriptionStatus: 'inactive',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        console.log('Novo usuário criado:', user.email);
    } else {
        // Atualiza última visita
        await userRef.update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
    }
}

/**
 * Verifica status da assinatura do usuário
 */
async function checkSubscriptionStatus() {
    if (!currentUser) return null;

    const userRef = db.collection('users').doc(currentUser.uid);
    const userDoc = await userRef.get();

    if (userDoc.exists) {
        const userData = userDoc.data();
        const subscriptionStatus = userData.subscriptionStatus || 'inactive';
        const plan = userData.plan || 'FREE';
        const subscriptionEnd = userData.subscriptionEnd;

        // Verifica se a assinatura expirou
        if (subscriptionEnd && subscriptionEnd.toDate() < new Date()) {
            // Assinatura expirou, atualiza para FREE
            await userRef.update({
                plan: 'FREE',
                subscriptionStatus: 'expired',
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            return {
                isVIP: false,
                plan: 'FREE',
                status: 'expired'
            };
        }

        return {
            isVIP: plan === 'VIP' && subscriptionStatus === 'active',
            plan: plan,
            status: subscriptionStatus,
            subscriptionEnd: subscriptionEnd
        };
    }

    return {
        isVIP: false,
        plan: 'FREE',
        status: 'inactive'
    };
}

/**
 * Obtém dados do usuário atual
 */
async function getCurrentUserData() {
    if (!currentUser) return null;

    const userRef = db.collection('users').doc(currentUser.uid);
    const userDoc = await userRef.get();

    if (userDoc.exists) {
        return userDoc.data();
    }

    return null;
}

/**
 * Verifica se o usuário tem plano VIP ativo
 */
async function isUserVIP() {
    const status = await checkSubscriptionStatus();
    return status ? status.isVIP : false;
}
