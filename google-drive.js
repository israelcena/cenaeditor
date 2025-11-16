// Google Drive Integration
// Gerencia autenticação e operações com Google Drive

let tokenClient;
let accessToken = null;
let gapiInited = false;
let gisInited = false;

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    gapiLoaded();
    gisLoaded();
});

/**
 * Callback após carregar a biblioteca GAPI
 */
function gapiLoaded() {
    gapi.load('client', initializeGapiClient);
}

/**
 * Callback após carregar a biblioteca GIS (Google Identity Services)
 */
async function initializeGapiClient() {
    try {
        await gapi.client.init({
            apiKey: GOOGLE_CONFIG.API_KEY,
            discoveryDocs: GOOGLE_CONFIG.DISCOVERY_DOCS,
        });
        gapiInited = true;
        maybeEnableButtons();
    } catch (error) {
        console.error('Erro ao inicializar GAPI:', error);
        updateAuthStatus('Erro ao inicializar Google API', false);
    }
}

/**
 * Callback após carregar GIS
 */
function gisLoaded() {
    tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CONFIG.CLIENT_ID,
        scope: GOOGLE_CONFIG.SCOPES,
        callback: '', // definido mais tarde
    });
    gisInited = true;
    maybeEnableButtons();
}

/**
 * Habilita UI quando as APIs estiverem prontas
 */
function maybeEnableButtons() {
    if (gapiInited && gisInited) {
        // Renderiza o botão de login do Google
        renderSignInButton();
    }
}

/**
 * Renderiza o botão de login do Google
 */
function renderSignInButton() {
    google.accounts.id.initialize({
        client_id: GOOGLE_CONFIG.CLIENT_ID,
        callback: handleCredentialResponse
    });

    google.accounts.id.renderButton(
        document.getElementById('googleSignInButton'),
        {
            theme: 'outline',
            size: 'large',
            text: 'signin_with',
            locale: 'pt-BR'
        }
    );

    // Também mostra o prompt One Tap
    google.accounts.id.prompt();
}

/**
 * Trata a resposta do login
 */
function handleCredentialResponse(response) {
    // O usuário fez login com sucesso
    const credential = response.credential;

    // Decodifica o JWT para obter informações do usuário
    const payload = parseJwt(credential);

    // Atualiza a UI
    updateAuthStatus(`Conectado como ${payload.name}`, true, payload.picture);

    // Agora precisa obter o token de acesso para a API do Drive
    requestAccessToken();
}

/**
 * Solicita token de acesso para Google Drive
 */
function requestAccessToken() {
    tokenClient.callback = async (resp) => {
        if (resp.error !== undefined) {
            throw (resp);
        }
        accessToken = resp.access_token;
        document.getElementById('driveControls').style.display = 'block';
    };

    if (accessToken === null) {
        // Solicita um token de acesso
        tokenClient.requestAccessToken({prompt: 'consent'});
    } else {
        // Pula a exibição do consentimento se já tiver um token
        tokenClient.requestAccessToken({prompt: ''});
    }
}

/**
 * Faz logout
 */
function handleSignOut() {
    if (accessToken) {
        google.accounts.oauth2.revoke(accessToken, () => {
            console.log('Token revogado.');
        });
        accessToken = null;
    }

    document.getElementById('driveControls').style.display = 'none';
    document.getElementById('signOutButton').style.display = 'none';
    updateAuthStatus('Status: Desconectado', false);

    // Re-renderiza o botão de login
    renderSignInButton();
}

/**
 * Atualiza o status de autenticação na UI
 */
function updateAuthStatus(message, isAuthenticated, photoUrl = null) {
    const statusElement = document.getElementById('authStatus');
    const signOutButton = document.getElementById('signOutButton');
    const googleSignInButton = document.getElementById('googleSignInButton');

    if (isAuthenticated) {
        statusElement.innerHTML = photoUrl
            ? `<img src="${photoUrl}" class="user-photo" alt="Foto do usuário"> <span class="status-text">${message}</span>`
            : `<span class="status-text">${message}</span>`;
        statusElement.className = 'auth-status authenticated';
        signOutButton.style.display = 'inline-block';
        googleSignInButton.style.display = 'none';
    } else {
        statusElement.innerHTML = `<span class="status-text">${message}</span>`;
        statusElement.className = 'auth-status';
        signOutButton.style.display = 'none';
        googleSignInButton.style.display = 'block';
    }
}

/**
 * Salva o conteúdo atual no Google Drive
 */
async function saveToGoogleDrive() {
    if (!accessToken) {
        alert('Por favor, faça login com sua conta Google primeiro.');
        return;
    }

    const fileName = document.getElementById('fileName').value || 'documento.html';
    const content = getHTML(); // Função do script.js original

    try {
        // Primeiro, verifica se já existe um arquivo com este nome
        const existingFile = await findFileByName(fileName);

        if (existingFile) {
            // Atualiza o arquivo existente
            await updateFile(existingFile.id, fileName, content);
            alert(`Arquivo "${fileName}" atualizado com sucesso no Google Drive!`);
        } else {
            // Cria um novo arquivo
            await createFile(fileName, content);
            alert(`Arquivo "${fileName}" salvo com sucesso no Google Drive!`);
        }
    } catch (error) {
        console.error('Erro ao salvar no Google Drive:', error);
        alert('Erro ao salvar no Google Drive. Verifique o console para mais detalhes.');
    }
}

/**
 * Procura um arquivo pelo nome
 */
async function findFileByName(fileName) {
    try {
        const response = await gapi.client.drive.files.list({
            q: `name='${fileName}' and trashed=false`,
            fields: 'files(id, name)',
            spaces: 'drive'
        });

        return response.result.files.length > 0 ? response.result.files[0] : null;
    } catch (error) {
        console.error('Erro ao procurar arquivo:', error);
        return null;
    }
}

/**
 * Cria um novo arquivo no Google Drive
 */
async function createFile(fileName, content) {
    const file = new Blob([content], {type: 'text/html'});
    const metadata = {
        name: fileName,
        mimeType: 'text/html'
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], {type: 'application/json'}));
    form.append('file', file);

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: new Headers({'Authorization': 'Bearer ' + accessToken}),
        body: form
    });

    return await response.json();
}

/**
 * Atualiza um arquivo existente no Google Drive
 */
async function updateFile(fileId, fileName, content) {
    const file = new Blob([content], {type: 'text/html'});
    const metadata = {
        name: fileName,
        mimeType: 'text/html'
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], {type: 'application/json'}));
    form.append('file', file);

    const response = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`, {
        method: 'PATCH',
        headers: new Headers({'Authorization': 'Bearer ' + accessToken}),
        body: form
    });

    return await response.json();
}

/**
 * Mostra a lista de arquivos salvos
 */
async function showFilesList() {
    if (!accessToken) {
        alert('Por favor, faça login com sua conta Google primeiro.');
        return;
    }

    const modal = document.getElementById('filesModal');
    const filesList = document.getElementById('filesList');

    modal.style.display = 'block';
    filesList.innerHTML = '<p class="loading">Carregando arquivos...</p>';

    try {
        const response = await gapi.client.drive.files.list({
            q: "mimeType='text/html' and trashed=false",
            fields: 'files(id, name, modifiedTime, size)',
            orderBy: 'modifiedTime desc',
            pageSize: 20
        });

        const files = response.result.files;

        if (files && files.length > 0) {
            let html = '<div class="files-grid">';
            files.forEach(file => {
                const date = new Date(file.modifiedTime).toLocaleString('pt-BR');
                const size = file.size ? formatBytes(file.size) : 'N/A';

                html += `
                    <div class="file-item">
                        <div class="file-icon">📄</div>
                        <div class="file-info">
                            <div class="file-name">${file.name}</div>
                            <div class="file-meta">${date} • ${size}</div>
                        </div>
                        <div class="file-actions">
                            <button onclick="loadFile('${file.id}', '${file.name}')" class="btn-load" title="Carregar">
                                📥
                            </button>
                            <button onclick="deleteFile('${file.id}')" class="btn-delete" title="Excluir">
                                🗑️
                            </button>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
            filesList.innerHTML = html;
        } else {
            filesList.innerHTML = '<p class="no-files">Nenhum arquivo encontrado no Google Drive.</p>';
        }
    } catch (error) {
        console.error('Erro ao listar arquivos:', error);
        filesList.innerHTML = '<p class="error">Erro ao carregar arquivos. Verifique o console.</p>';
    }
}

/**
 * Carrega um arquivo do Google Drive
 */
async function loadFile(fileId, fileName) {
    if (!accessToken) {
        alert('Por favor, faça login com sua conta Google primeiro.');
        return;
    }

    try {
        const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
            headers: new Headers({'Authorization': 'Bearer ' + accessToken})
        });

        const content = await response.text();

        // Atualiza o editor com o conteúdo
        document.getElementById('editor').innerHTML = content;
        document.getElementById('fileName').value = fileName;
        atualizarHTML(); // Função do script.js original

        closeFilesModal();
        alert(`Arquivo "${fileName}" carregado com sucesso!`);
    } catch (error) {
        console.error('Erro ao carregar arquivo:', error);
        alert('Erro ao carregar arquivo. Verifique o console para mais detalhes.');
    }
}

/**
 * Exclui um arquivo do Google Drive
 */
async function deleteFile(fileId) {
    if (!accessToken) {
        alert('Por favor, faça login com sua conta Google primeiro.');
        return;
    }

    if (!confirm('Tem certeza que deseja excluir este arquivo?')) {
        return;
    }

    try {
        await gapi.client.drive.files.delete({
            fileId: fileId
        });

        alert('Arquivo excluído com sucesso!');
        showFilesList(); // Atualiza a lista
    } catch (error) {
        console.error('Erro ao excluir arquivo:', error);
        alert('Erro ao excluir arquivo. Verifique o console para mais detalhes.');
    }
}

/**
 * Fecha o modal de arquivos
 */
function closeFilesModal() {
    document.getElementById('filesModal').style.display = 'none';
}

/**
 * Fecha o modal ao clicar fora dele
 */
window.onclick = function(event) {
    const modal = document.getElementById('filesModal');
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}

// Funções utilitárias

/**
 * Decodifica um JWT token
 */
function parseJwt(token) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
}

/**
 * Formata bytes em formato legível
 */
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
