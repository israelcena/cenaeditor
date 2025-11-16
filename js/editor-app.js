// Aplicação do Editor
// Gerencia lógica específica do editor e verificações de permissões

// Aguarda o carregamento completo
document.addEventListener('DOMContentLoaded', async function() {
    await initializeEditor();
});

/**
 * Inicializa o editor e verifica permissões
 */
async function initializeEditor() {
    // Aguarda autenticação
    setTimeout(async () => {
        if (!currentUser) {
            alert('Você precisa estar logado para usar o editor.');
            window.location.href = '../index.html';
            return;
        }

        // Carrega dados do usuário
        const userData = await getCurrentUserData();
        const subscriptionStatus = await checkSubscriptionStatus();

        // Atualiza UI com informações do usuário
        updateEditorUI(userData, subscriptionStatus);

        // Configura proteção das funcionalidades VIP
        setupVIPProtection(subscriptionStatus);

    }, 1000); // Aguarda 1 segundo para o Firebase inicializar
}

/**
 * Atualiza interface do editor com informações do usuário
 */
function updateEditorUI(userData, subscriptionStatus) {
    const container = document.querySelector('.container');

    // Adiciona header com informações do usuário
    const userHeader = document.createElement('div');
    userHeader.className = 'user-header';
    userHeader.innerHTML = `
        <div class="user-info">
            <img src="${userData.photoURL || '/assets/default-avatar.png'}" alt="Avatar" class="user-avatar">
            <div class="user-details">
                <div class="user-name">${userData.displayName || userData.email}</div>
                <div class="user-plan ${subscriptionStatus.isVIP ? 'vip' : 'free'}">
                    ${subscriptionStatus.isVIP ? '⭐ VIP' : '🆓 FREE'}
                </div>
            </div>
        </div>
        <div class="user-actions">
            ${!subscriptionStatus.isVIP ? '<button onclick="showUpgradeModal()" class="btn-upgrade">Upgrade para VIP</button>' : ''}
            <button onclick="signOut()" class="btn-logout">Sair</button>
        </div>
    `;

    // Insere no início do container
    container.insertBefore(userHeader, container.firstChild);

    // Adiciona badge VIP se for usuário VIP
    if (subscriptionStatus.isVIP) {
        document.querySelector('h1').innerHTML += ' <span class="vip-badge">VIP</span>';
    }
}

/**
 * Configura proteção das funcionalidades VIP
 */
function setupVIPProtection(subscriptionStatus) {
    const isVIP = subscriptionStatus.isVIP;

    // Modifica os botões do Google Drive
    const driveControls = document.getElementById('driveControls');

    if (!isVIP && driveControls) {
        // Desabilita funcionalidades VIP para usuários FREE
        const saveButton = driveControls.querySelector('.btn-primary');
        const filesButton = driveControls.querySelector('.btn-secondary');

        if (saveButton) {
            saveButton.onclick = function(e) {
                e.preventDefault();
                showUpgradeModal();
            };
            saveButton.innerHTML = '🔒 Salvar no Drive (VIP)';
            saveButton.classList.add('vip-only');
        }

        if (filesButton) {
            filesButton.onclick = function(e) {
                e.preventDefault();
                showUpgradeModal();
            };
            filesButton.innerHTML = '🔒 Meus Arquivos (VIP)';
            filesButton.classList.add('vip-only');
        }

        // Adiciona mensagem informativa
        const vipMessage = document.createElement('div');
        vipMessage.className = 'vip-message';
        vipMessage.innerHTML = `
            <span class="vip-icon">⭐</span>
            <span>Salvar no Google Drive é exclusivo para membros VIP.
            <a href="#" onclick="showUpgradeModal(); return false;">Faça upgrade agora por apenas R$ 5/mês!</a></span>
        `;
        driveControls.insertBefore(vipMessage, driveControls.firstChild);
    }
}

/**
 * Mostra modal de upgrade para VIP
 */
function showUpgradeModal() {
    const modal = document.createElement('div');
    modal.className = 'modal upgrade-modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content upgrade-content">
            <div class="modal-header">
                <h2>⭐ Upgrade para VIP</h2>
                <button class="close-modal" onclick="closeUpgradeModal()">&times;</button>
            </div>
            <div class="upgrade-body">
                <div class="upgrade-hero">
                    <h3>Desbloqueie Todo o Potencial do CenaEditor Pro!</h3>
                    <p class="upgrade-price">Apenas <span class="price">R$ 5,00</span>/mês</p>
                </div>
                <div class="upgrade-features">
                    <h4>O que você ganha com o Plano VIP:</h4>
                    <ul>
                        <li><span class="check">✓</span> Salvamento ilimitado no Google Drive</li>
                        <li><span class="check">✓</span> Carregamento de arquivos do Drive</li>
                        <li><span class="check">✓</span> Gerenciamento completo de documentos</li>
                        <li><span class="check">✓</span> Sincronização automática</li>
                        <li><span class="check">✓</span> Acesso prioritário a novos recursos</li>
                        <li><span class="check">✓</span> Suporte prioritário</li>
                    </ul>
                </div>
                <div class="upgrade-cta">
                    <button onclick="startVIPSubscription()" class="btn-subscribe">
                        Assinar Plano VIP Agora
                    </button>
                    <p class="upgrade-note">Cancele quando quiser. Sem taxas ocultas.</p>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

/**
 * Fecha modal de upgrade
 */
function closeUpgradeModal() {
    const modal = document.querySelector('.upgrade-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Override da função saveToGoogleDrive para verificar VIP
 */
const originalSaveToGoogleDrive = window.saveToGoogleDrive;
window.saveToGoogleDrive = async function() {
    const subscriptionStatus = await checkSubscriptionStatus();

    if (!subscriptionStatus.isVIP) {
        showUpgradeModal();
        return;
    }

    // Chama a função original se for VIP
    if (originalSaveToGoogleDrive) {
        return originalSaveToGoogleDrive();
    }
};

/**
 * Override da função showFilesList para verificar VIP
 */
const originalShowFilesList = window.showFilesList;
window.showFilesList = async function() {
    const subscriptionStatus = await checkSubscriptionStatus();

    if (!subscriptionStatus.isVIP) {
        showUpgradeModal();
        return;
    }

    // Chama a função original se for VIP
    if (originalShowFilesList) {
        return originalShowFilesList();
    }
};

// Adiciona função de teste VIP (REMOVER EM PRODUÇÃO)
window.testActivateVIP = activateVIPForTesting;
