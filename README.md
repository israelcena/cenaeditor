# CenaEditor Pro - Editor de Texto SaaS 🚀

Editor de texto rico profissional com integração ao Google Drive. Transforme suas ideias em documentos HTML formatados com uma interface moderna e intuitiva.

## 🌟 Características

- **Editor Rico**: Formatação completa de texto (negrito, itálico, sublinhado, listas, títulos)
- **Google Drive Integration**: Salve e carregue documentos diretamente do Google Drive (Plano VIP)
- **Autenticação Google**: Login seguro com conta Google via OAuth 2.0
- **Planos Flexíveis**: FREE para uso básico, VIP para recursos avançados
- **Sistema de Assinaturas**: Integração com PagSeguro para pagamentos recorrentes
- **Interface Moderna**: Design SaaS profissional com landing page
- **Totalmente Responsivo**: Funciona em desktop, tablet e mobile
- **Vanilla JavaScript**: Sem dependências pesadas, super rápido

## 📦 Estrutura do Projeto

```
cenaeditor/
├── index.html                 # Landing page
├── pages/
│   ├── editor.html           # Aplicação do editor
│   └── payment-success.html  # Página de sucesso de pagamento
├── css/
│   ├── landing.css           # Estilos da landing page
│   └── editor.css            # Estilos do editor
├── js/
│   ├── auth.js               # Sistema de autenticação
│   ├── subscription.js       # Gerenciamento de assinaturas
│   ├── editor-core.js        # Lógica principal do editor
│   ├── google-drive.js       # Integração com Google Drive
│   ├── editor-app.js         # Aplicação e proteção VIP
│   └── landing.js            # Lógica da landing page
├── config.js                 # Configuração Google API (gitignored)
├── firebase-config.js        # Configuração Firebase (gitignored)
├── config.example.js         # Exemplo de configuração Google
├── firebase-config.example.js # Exemplo de configuração Firebase
└── README.md                 # Este arquivo
```

## 🚀 Configuração Rápida

### 1. Clone o Repositório

```bash
git clone https://github.com/seu-usuario/cenaeditor.git
cd cenaeditor
```

### 2. Configure o Firebase

#### 2.1 Criar Projeto no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Siga o assistente de criação

#### 2.2 Ativar Authentication

1. No menu lateral, vá em **Authentication**
2. Clique em "Começar"
3. Ative o provedor **Google**:
   - Clique em "Google"
   - Ative o botão
   - Configure email de suporte
   - Salve

#### 2.3 Criar Firestore Database

1. No menu lateral, vá em **Firestore Database**
2. Clique em "Criar banco de dados"
3. Escolha modo de produção
4. Selecione localização (southamerica-east1 para Brasil)

#### 2.4 Configurar Regras de Segurança

No Firestore, vá em "Regras" e adicione:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuários podem ler/escrever apenas seus próprios dados
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Pedidos de assinatura
    match /subscriptionOrders/{orderId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

#### 2.5 Obter Credenciais

1. Vá em **Configurações do projeto** (ícone de engrenagem)
2. Role até "Seus aplicativos"
3. Clique no ícone da Web (</>)
4. Registre o app
5. Copie a configuração do Firebase

#### 2.6 Configurar firebase-config.js

```bash
cp firebase-config.example.js firebase-config.js
```

Edite `firebase-config.js` com suas credenciais:

```javascript
const firebaseConfig = {
    apiKey: "SUA_API_KEY",
    authDomain: "SEU_PROJETO.firebaseapp.com",
    projectId: "SEU_PROJETO_ID",
    storageBucket: "SEU_PROJETO.appspot.com",
    messagingSenderId: "SEU_SENDER_ID",
    appId: "SEU_APP_ID"
};
```

### 3. Configure Google Drive API

#### 3.1 Criar Projeto no Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Ative as APIs necessárias:
   - Google Drive API
   - Google Identity Services

#### 3.2 Criar Credenciais OAuth 2.0

1. Vá em **APIs e serviços** > **Credenciais**
2. Clique em **+ CRIAR CREDENCIAIS** > **ID do cliente OAuth**
3. Configure a tela de consentimento OAuth (se necessário)
4. Escolha **Aplicativo da Web**
5. Configure:
   - **Nome**: CenaEditor Pro
   - **Origens JavaScript autorizadas**:
     - `http://localhost:8000`
     - Seu domínio de produção (ex: `https://seudominio.com`)
   - **URIs de redirecionamento autorizados**:
     - `http://localhost:8000`
     - Seu domínio de produção
6. Clique em **CRIAR**
7. Copie o **CLIENT_ID** gerado

#### 3.3 Configurar config.js

```bash
cp config.example.js config.js
```

Edite `config.js` com suas credenciais:

```javascript
const GOOGLE_CONFIG = {
    CLIENT_ID: 'SEU_CLIENT_ID.apps.googleusercontent.com',
    API_KEY: 'SUA_API_KEY', // Opcional
    SCOPES: 'https://www.googleapis.com/auth/drive.file',
    DISCOVERY_DOCS: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest']
};
```

### 4. Configure PagSeguro

#### 4.1 Criar Conta no PagSeguro

1. Acesse [PagSeguro](https://pagseguro.uol.com.br/)
2. Crie uma conta empresarial

#### 4.2 Obter Token de Integração

1. Acesse sua conta PagSeguro
2. Vá em **Integrações** > **Token de Segurança**
3. Gere um novo token
4. Copie o token gerado

#### 4.3 Configurar subscription.js

Edite `js/subscription.js` e atualize:

```javascript
const PAGSEGURO_CONFIG = {
    email: 'SEU_EMAIL_PAGSEGURO@example.com',
    token: 'SEU_TOKEN_PAGSEGURO',
    sandbox: true, // false em produção
    redirectURL: window.location.origin + '/pages/payment-success.html',
    notificationURL: 'https://seu-backend.com/webhooks/pagseguro'
};
```

### 5. Executar o Projeto

Como o Google e Firebase exigem HTTPS ou localhost, você precisa usar um servidor local:

#### Opção 1: Python

```bash
# Python 3
python -m http.server 8000
```

#### Opção 2: Node.js

```bash
npx http-server -p 8000
```

#### Opção 3: PHP

```bash
php -S localhost:8000
```

Acesse: `http://localhost:8000`

## 💎 Planos e Recursos

### Plano FREE

- ✅ Editor de texto rico
- ✅ Formatação completa
- ✅ Visualização HTML em tempo real
- ✅ Copiar HTML para clipboard
- ❌ Salvar no Google Drive
- ❌ Gerenciar arquivos

### Plano VIP (R$ 5/mês)

- ✅ Todos os recursos do FREE
- ✅ Salvamento ilimitado no Google Drive
- ✅ Carregamento de arquivos do Drive
- ✅ Gerenciamento completo de documentos
- ✅ Sincronização automática
- ✅ Suporte prioritário
- ✅ Acesso antecipado a novos recursos

## 🔧 Desenvolvimento e Deploy

### Estrutura de Dados no Firestore

#### Coleção `users`

```javascript
{
  email: "usuario@example.com",
  displayName: "Nome do Usuário",
  photoURL: "https://...",
  plan: "FREE" | "VIP",
  subscriptionStatus: "inactive" | "active" | "cancelled" | "expired",
  subscriptionStart: Timestamp,
  subscriptionEnd: Timestamp,
  lastTransactionId: "TRANS123",
  createdAt: Timestamp,
  updatedAt: Timestamp,
  lastLogin: Timestamp
}
```

#### Coleção `subscriptionOrders`

```javascript
{
  userId: "uid123",
  userEmail: "usuario@example.com",
  plan: "VIP",
  amount: 5.00,
  status: "pending" | "approved" | "cancelled",
  createdAt: Timestamp
}
```

### Webhooks do PagSeguro

Para processar pagamentos automaticamente, você precisará de um backend para receber webhooks do PagSeguro.

Exemplo de Cloud Function (Firebase):

```javascript
// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.pagseguroWebhook = functions.https.onRequest(async (req, res) => {
    const notificationCode = req.body.notificationCode;

    // Consultar PagSeguro para detalhes da transação
    // Atualizar status da assinatura no Firestore
    // Ativar plano VIP se pagamento aprovado

    res.status(200).send('OK');
});
```

### Modo de Teste (Ativar VIP Manualmente)

Para testes, você pode ativar o VIP manualmente no console do navegador:

```javascript
// No editor, com usuário logado
testActivateVIP()
```

Isso ativará o VIP por 30 dias. **REMOVER EM PRODUÇÃO!**

## 🔒 Segurança

- Autenticação via Google OAuth 2.0
- Credenciais nunca expostas no código (gitignored)
- Regras de segurança do Firestore
- Escopo restrito do Google Drive (apenas arquivos criados pelo app)
- Tokens de acesso gerenciados de forma segura

## 📱 Responsividade

O projeto é totalmente responsivo e funciona em:
- Desktop (1920px+)
- Laptop (1366px+)
- Tablet (768px+)
- Mobile (320px+)

## 🐛 Troubleshooting

### Erro de CORS

Se você receber erros de CORS, certifique-se de:
1. Estar usando um servidor local (não `file://`)
2. Ter configurado as origens autorizadas corretamente no Google Cloud Console

### Firebase não inicializa

Verifique se:
1. O arquivo `firebase-config.js` existe e está configurado
2. As credenciais estão corretas
3. O Authentication e Firestore estão ativados no Firebase Console

### Login com Google não funciona

Certifique-se de:
1. Ter configurado o OAuth no Google Cloud Console
2. As origens JavaScript autorizadas estão corretas
3. O domínio atual está na lista de origens autorizadas

## 📄 Licença

Este projeto é de código aberto e está disponível para uso livre.

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:
1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📧 Suporte

Para dúvidas ou sugestões:
- Abra uma issue no GitHub
- Email: suporte@cenaeditor.com

## 🎯 Roadmap

- [ ] Suporte a mais formatos de exportação (PDF, DOCX)
- [ ] Editor colaborativo em tempo real
- [ ] Templates pré-definidos
- [ ] Suporte a mais idiomas
- [ ] App mobile nativo
- [ ] Integração com Dropbox e OneDrive
- [ ] Sistema de comentários e anotações

---

Desenvolvido com ❤️ por CenaEditor Team
