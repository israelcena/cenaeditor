// Google API Configuration
// Para obter suas credenciais:
// 1. Acesse https://console.cloud.google.com/
// 2. Crie um novo projeto ou selecione um existente
// 3. Ative as APIs: Google Drive API e Google Sign-In
// 4. Vá em "Credenciais" e crie um "ID do cliente OAuth 2.0"
// 5. Adicione http://localhost:8000 e seu domínio aos "URIs de redirecionamento autorizados"
// 6. Copie o CLIENT_ID gerado

const GOOGLE_CONFIG = {
    CLIENT_ID: 'SEU_CLIENT_ID_AQUI.apps.googleusercontent.com',
    API_KEY: 'SUA_API_KEY_AQUI', // Opcional, mas recomendado
    SCOPES: 'https://www.googleapis.com/auth/drive.file',
    DISCOVERY_DOCS: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest']
};
