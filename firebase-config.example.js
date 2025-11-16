// Configuração do Firebase - Exemplo
// Para obter suas credenciais:
// 1. Acesse https://console.firebase.google.com/
// 2. Crie um novo projeto ou selecione um existente
// 3. Vá em "Configurações do projeto" > "Geral"
// 4. Role até "Seus aplicativos" e clique em "Web" (</>)
// 5. Copie a configuração do Firebase
// 6. Ative Authentication (Google Sign-In) e Firestore Database

const firebaseConfig = {
    apiKey: "AIzaSy...your-api-key",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123def456"
};

// Inicializar Firebase
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
}
