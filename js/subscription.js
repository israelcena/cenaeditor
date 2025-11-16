// Sistema de Assinaturas
// Gerencia integração com PagSeguro e controle de planos

// Configuração do PagSeguro
const PAGSEGURO_CONFIG = {
    email: 'SEU_EMAIL_PAGSEGURO@example.com',
    token: 'SEU_TOKEN_PAGSEGURO',
    sandbox: true, // true para ambiente de testes, false para produção
    redirectURL: window.location.origin + '/pages/payment-success.html',
    notificationURL: 'https://seu-backend.com/webhooks/pagseguro' // Você precisará de um backend para webhooks
};

/**
 * Inicia processo de assinatura VIP
 */
async function startVIPSubscription() {
    if (!currentUser) {
        alert('Por favor, faça login primeiro.');
        return;
    }

    // Verifica se já é VIP
    const subscriptionStatus = await checkSubscriptionStatus();
    if (subscriptionStatus && subscriptionStatus.isVIP) {
        alert('Você já possui um plano VIP ativo!');
        return;
    }

    // Cria pedido de assinatura
    try {
        await createSubscriptionOrder();
    } catch (error) {
        console.error('Erro ao criar assinatura:', error);
        alert('Erro ao processar assinatura. Tente novamente.');
    }
}

/**
 * Cria ordem de pagamento no PagSeguro
 */
async function createSubscriptionOrder() {
    // Salva o pedido pendente no Firestore
    const orderRef = await db.collection('subscriptionOrders').add({
        userId: currentUser.uid,
        userEmail: currentUser.email,
        plan: 'VIP',
        amount: 5.00,
        status: 'pending',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    // Por segurança, o ideal é que o backend gere o link de pagamento
    // Aqui está uma implementação simplificada usando PagSeguro Transparente/Link de Pagamento

    // OPÇÃO 1: Redirecionamento para checkout do PagSeguro
    const checkoutData = {
        email: PAGSEGURO_CONFIG.email,
        token: PAGSEGURO_CONFIG.token,
        currency: 'BRL',
        itemId1: '0001',
        itemDescription1: 'Plano VIP - CenaEditor Pro (Mensal)',
        itemAmount1: '5.00',
        itemQuantity1: '1',
        reference: orderRef.id,
        senderEmail: currentUser.email,
        senderName: currentUser.displayName || 'Usuário',
        redirectURL: PAGSEGURO_CONFIG.redirectURL,
        notificationURL: PAGSEGURO_CONFIG.notificationURL
    };

    // Cria formulário para submissão
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = PAGSEGURO_CONFIG.sandbox
        ? 'https://sandbox.pagseguro.uol.com.br/v2/checkout/payment.html'
        : 'https://pagseguro.uol.com.br/v2/checkout/payment.html';

    // Adiciona campos ao formulário
    Object.keys(checkoutData).forEach(key => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = checkoutData[key];
        form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
}

/**
 * OPÇÃO 2: Checkout Transparente do PagSeguro (mais complexo)
 * Requer backend para gerar session ID e processar pagamento
 */
async function createTransparentCheckout() {
    // Esta é uma implementação mais complexa que requer:
    // 1. Backend para gerar session ID
    // 2. Coletar dados do cartão do usuário
    // 3. Tokenizar o cartão
    // 4. Enviar para o backend processar o pagamento

    alert('Funcionalidade de Checkout Transparente requer backend. Use o checkout padrão por enquanto.');
}

/**
 * Ativa assinatura VIP (chamado pelo webhook do backend)
 * Esta função seria chamada quando o webhook confirmar o pagamento
 */
async function activateVIPSubscription(userId, transactionId, subscriptionEndDate) {
    const userRef = db.collection('users').doc(userId);

    await userRef.update({
        plan: 'VIP',
        subscriptionStatus: 'active',
        subscriptionStart: firebase.firestore.FieldValue.serverTimestamp(),
        subscriptionEnd: subscriptionEndDate,
        lastTransactionId: transactionId,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    console.log('Assinatura VIP ativada para usuário:', userId);
}

/**
 * Cancela assinatura VIP
 */
async function cancelVIPSubscription() {
    if (!currentUser) {
        alert('Por favor, faça login primeiro.');
        return;
    }

    if (!confirm('Tem certeza que deseja cancelar sua assinatura VIP?')) {
        return;
    }

    try {
        const userRef = db.collection('users').doc(currentUser.uid);

        await userRef.update({
            subscriptionStatus: 'cancelled',
            cancelledAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert('Assinatura cancelada com sucesso. Você poderá usar os recursos VIP até o final do período pago.');

        // Atualiza a interface
        window.location.reload();
    } catch (error) {
        console.error('Erro ao cancelar assinatura:', error);
        alert('Erro ao cancelar assinatura. Tente novamente.');
    }
}

/**
 * Exibe informações da assinatura
 */
async function displaySubscriptionInfo() {
    const status = await checkSubscriptionStatus();

    if (!status) {
        return 'Plano FREE';
    }

    if (status.isVIP) {
        const endDate = status.subscriptionEnd ? status.subscriptionEnd.toDate().toLocaleDateString('pt-BR') : 'N/A';
        return `Plano VIP (ativo até ${endDate})`;
    }

    return `Plano ${status.plan} (${status.status})`;
}

/**
 * Simulação: Ativa VIP por 30 dias (APENAS PARA TESTES)
 * REMOVER EM PRODUÇÃO
 */
async function activateVIPForTesting() {
    if (!currentUser) {
        alert('Faça login primeiro');
        return;
    }

    const userRef = db.collection('users').doc(currentUser.uid);
    const subscriptionEndDate = new Date();
    subscriptionEndDate.setDate(subscriptionEndDate.getDate() + 30);

    await userRef.update({
        plan: 'VIP',
        subscriptionStatus: 'active',
        subscriptionStart: firebase.firestore.FieldValue.serverTimestamp(),
        subscriptionEnd: firebase.firestore.Timestamp.fromDate(subscriptionEndDate),
        lastTransactionId: 'TEST-' + Date.now(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    alert('VIP ativado por 30 dias (modo de teste)');
    window.location.reload();
}
