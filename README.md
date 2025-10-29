# Editor de Texto - Vanilla JS

Editor de texto rico desenvolvido em JavaScript puro (vanilla JS) que armazena todo o conteúdo HTML editado em uma variável global.

## Características

- **Sem dependências**: Desenvolvido 100% em JavaScript vanilla
- **Armazenamento automático**: Todo o HTML é automaticamente armazenado na variável `htmlFinal`
- **Editor rico**: Suporte para formatação de texto, listas, alinhamento e mais
- **Visualização em tempo real**: Veja o HTML gerado em tempo real
- **Interface moderna**: Design limpo e responsivo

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

### Outras Funcionalidades
- Copiar HTML para área de transferência
- Visualizar HTML no console do navegador
- Limpar todo o conteúdo
- Visualização em tempo real do HTML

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
├── index.html      # Estrutura HTML do editor
├── style.css       # Estilos e layout
├── script.js       # Lógica JavaScript
└── README.md       # Este arquivo
```

## Variáveis e Funções Globais

### Variáveis

- `htmlFinal`: String contendo o HTML atual do editor

### Funções

- `atualizarHTML()`: Atualiza a variável `htmlFinal` com o conteúdo atual
- `formatDoc(cmd, value)`: Aplica formatação ao texto selecionado
- `limparEditor()`: Limpa todo o conteúdo do editor
- `copiarHTML()`: Copia o HTML para a área de transferência
- `mostrarHTML()`: Exibe o HTML no console do navegador
- `getHTML()`: Retorna o HTML atual (atualizado)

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
