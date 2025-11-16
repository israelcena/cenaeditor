# Editor de Texto - Vanilla JS

Editor de texto rico desenvolvido em JavaScript puro (vanilla JS) que armazena todo o conteúdo HTML editado em uma variável global, com integração ao Google Drive para salvar e carregar documentos.

## Características

- **Sem dependências**: Desenvolvido 100% em JavaScript vanilla
- **Armazenamento automático**: Todo o HTML é automaticamente armazenado na variável `htmlFinal`
- **Editor rico**: Suporte para formatação de texto, listas, alinhamento e mais
- **Visualização em tempo real**: Veja o HTML gerado em tempo real
- **Interface moderna**: Design limpo e responsivo
- **Login com Google**: Autenticação segura usando Google OAuth
- **Integração Google Drive**: Salve e carregue documentos diretamente do Google Drive
- **Gerenciamento de arquivos**: Liste, carregue e exclua seus documentos salvos

## Funcionalidades

### Formatação de Texto
- Negrito
- Itálico
- Sublinhado
- Tachado

### Alinhamento
- Alinhar à esquerda
- Centralizar
- Alinhar à direita

### Listas
- Listas numeradas
- Listas com marcadores

### Tamanhos e Formatos
- 7 tamanhos de texto diferentes
- Títulos (H1, H2, H3, H4)
- Parágrafos

### Google Drive
- Login com conta Google
- Salvar documentos no Google Drive
- Carregar documentos salvos
- Listar todos os documentos
- Excluir documentos
- Atualizar documentos existentes

### Outras Funcionalidades
- Copiar HTML para área de transferência
- Visualizar HTML no console do navegador
- Limpar todo o conteúdo
- Visualização em tempo real do HTML

## Configuração do Google Drive

Para habilitar a integração com Google Drive, você precisa configurar suas credenciais da Google API:

### 1. Criar Projeto no Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Ative as seguintes APIs:
   - Google Drive API
   - Google Sign-In API (Google Identity Services)

### 2. Criar Credenciais OAuth 2.0

1. No menu lateral, vá em **APIs e serviços** > **Credenciais**
2. Clique em **+ CRIAR CREDENCIAIS** > **ID do cliente OAuth**
3. Escolha **Aplicativo da Web**
4. Configure:
   - **Nome**: Editor de Texto
   - **Origens JavaScript autorizadas**:
     - `http://localhost:8000`
     - `http://localhost:3000`
     - Seu domínio de produção (ex: `https://seudominio.com`)
   - **URIs de redirecionamento autorizados**:
     - `http://localhost:8000`
     - Seu domínio de produção
5. Clique em **CRIAR**
6. Copie o **ID do cliente** gerado

### 3. Criar API Key (Opcional, mas recomendado)

1. No menu **Credenciais**, clique em **+ CRIAR CREDENCIAIS** > **Chave de API**
2. Copie a chave gerada
3. Recomenda-se restringir a chave apenas para Google Drive API

### 4. Configurar o Projeto

1. Abra o arquivo `config.js`
2. Substitua as credenciais de exemplo:

```javascript
const GOOGLE_CONFIG = {
    CLIENT_ID: 'SEU_CLIENT_ID_AQUI.apps.googleusercontent.com',
    API_KEY: 'SUA_API_KEY_AQUI', // Opcional
    SCOPES: 'https://www.googleapis.com/auth/drive.file',
    DISCOVERY_DOCS: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest']
};
```

### 5. Executar o Projeto

Como o Google não permite autenticação OAuth em arquivos locais (file://), você precisa usar um servidor local:

**Opção 1: Python**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Opção 2: Node.js (npx)**
```bash
npx http-server -p 8000
```

**Opção 3: PHP**
```bash
php -S localhost:8000
```

Depois acesse: `http://localhost:8000`

## Como Usar

### Instalação

1. Clone ou baixe este repositório
2. Abra o arquivo `index.html` em seu navegador

Não é necessário instalar nenhuma dependência ou executar comandos de build.

### Uso Básico

1. Digite ou cole seu texto na área do editor
2. Use os botões da barra de ferramentas para formatar o texto
3. O HTML será automaticamente armazenado na variável `htmlFinal`
4. Visualize o HTML gerado na área "HTML Armazenado"

### Usando Google Drive

1. **Login**: Clique no botão "Fazer login com o Google"
2. **Autorizar**: Permita o acesso ao Google Drive quando solicitado
3. **Salvar**:
   - Digite um nome para o arquivo no campo "Nome do arquivo"
   - Clique em "💾 Salvar no Google Drive"
   - Se já existir um arquivo com o mesmo nome, ele será atualizado
4. **Carregar**:
   - Clique em "📂 Meus Arquivos"
   - Visualize todos os seus documentos salvos
   - Clique no botão 📥 para carregar um documento
   - Clique no botão 🗑️ para excluir um documento
5. **Logout**: Clique em "Sair da Conta Google" quando terminar

### Acessando o HTML via JavaScript

A variável `htmlFinal` está disponível globalmente. Você pode acessá-la de várias formas:

```javascript
// Acessar diretamente a variável
console.log(htmlFinal);

// Usar a função getHTML() que atualiza e retorna o HTML
let html = getHTML();
console.log(html);

// Atualizar manualmente a variável
atualizarHTML();
```

### Exemplos de Uso

#### No Console do Navegador (F12)

```javascript
// Obter o HTML atual
let conteudo = getHTML();

// Verificar o tamanho do conteúdo
console.log('Tamanho:', htmlFinal.length, 'caracteres');

// Salvar em localStorage (exemplo)
localStorage.setItem('meuTexto', htmlFinal);

// Carregar de localStorage (exemplo)
let textoSalvo = localStorage.getItem('meuTexto');
document.getElementById('editor').innerHTML = textoSalvo;
```

#### Integração com Formulários

```html
<form onsubmit="enviarFormulario(event)">
    <button type="submit">Enviar</button>
</form>

<script>
function enviarFormulario(e) {
    e.preventDefault();
    let html = getHTML();

    // Enviar via fetch, axios, etc.
    fetch('/api/salvar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ conteudo: html })
    });
}
</script>
```

## Estrutura de Arquivos

```
cenaeditor/
├── index.html           # Estrutura HTML do editor
├── style.css            # Estilos e layout
├── script.js            # Lógica JavaScript do editor
├── google-drive.js      # Integração com Google Drive
├── config.js            # Configuração da Google API (você precisa configurar)
├── config.example.js    # Exemplo de configuração
└── README.md            # Este arquivo
```

## Variáveis e Funções Globais

### Variáveis

- `htmlFinal`: String contendo o HTML atual do editor
- `accessToken`: Token de acesso do Google OAuth (gerenciado automaticamente)
- `tokenClient`: Cliente OAuth do Google (gerenciado automaticamente)

### Funções do Editor

- `atualizarHTML()`: Atualiza a variável `htmlFinal` com o conteúdo atual
- `formatDoc(cmd, value)`: Aplica formatação ao texto selecionado
- `limparEditor()`: Limpa todo o conteúdo do editor
- `copiarHTML()`: Copia o HTML para a área de transferência
- `mostrarHTML()`: Exibe o HTML no console do navegador
- `getHTML()`: Retorna o HTML atual (atualizado)

### Funções do Google Drive

- `handleSignOut()`: Faz logout da conta Google
- `saveToGoogleDrive()`: Salva o documento atual no Google Drive
- `showFilesList()`: Exibe modal com lista de arquivos salvos
- `loadFile(fileId, fileName)`: Carrega um arquivo do Google Drive
- `deleteFile(fileId)`: Exclui um arquivo do Google Drive
- `closeFilesModal()`: Fecha o modal de arquivos

## Compatibilidade

O editor funciona em todos os navegadores modernos que suportam:
- `contenteditable`
- `document.execCommand`
- ES6 JavaScript

Testado em:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Personalização

### Alterar Cores

Edite as variáveis de gradiente em `style.css`:

```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Adicionar Novos Botões

Em `index.html`, adicione um novo botão na toolbar:

```html
<button onclick="formatDoc('comando')" title="Descrição">
    Texto
</button>
```

### Modificar Altura do Editor

Em `style.css`:

```css
.editor {
    min-height: 400px; /* Altere este valor */
}
```

## Licença

Este projeto é de código aberto e está disponível para uso livre.

## Suporte

Para dúvidas ou sugestões, abra uma issue no repositório do projeto.
