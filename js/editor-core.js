// Variável global que armazena o HTML final do editor
let htmlFinal = '';

// Referência ao elemento do editor
const editor = document.getElementById('editor');
const htmlOutput = document.getElementById('htmlOutput');

// Função para atualizar a variável htmlFinal
function atualizarHTML() {
    htmlFinal = editor.innerHTML;
    htmlOutput.textContent = htmlFinal;
    return htmlFinal;
}

// Função para formatar o documento
function formatDoc(cmd, value = null) {
    if (value) {
        document.execCommand(cmd, false, value);
    } else {
        document.execCommand(cmd, false, null);
    }
    editor.focus();
}

// Função para limpar o editor
function limparEditor() {
    if (confirm('Tem certeza que deseja limpar todo o conteúdo?')) {
        editor.innerHTML = '<p><br></p>';
        atualizarHTML();
        editor.focus();
    }
}

// Função para copiar o HTML
function copiarHTML() {
    atualizarHTML();

    // Cria um elemento temporário para copiar o texto
    const tempTextArea = document.createElement('textarea');
    tempTextArea.value = htmlFinal;
    document.body.appendChild(tempTextArea);
    tempTextArea.select();

    try {
        document.execCommand('copy');
        alert('HTML copiado para a área de transferência!');
    } catch (err) {
        console.error('Erro ao copiar:', err);
        alert('Erro ao copiar o HTML.');
    }

    document.body.removeChild(tempTextArea);
}

// Função para mostrar o HTML no console
function mostrarHTML() {
    atualizarHTML();
    console.log('=== HTML FINAL ===');
    console.log(htmlFinal);
    console.log('================');
    alert('HTML exibido no console do navegador (F12)');
}

// Event listeners para atualizar o HTML em tempo real
editor.addEventListener('input', function() {
    atualizarHTML();
});

editor.addEventListener('paste', function(e) {
    // Atualiza após o paste
    setTimeout(atualizarHTML, 10);
});

editor.addEventListener('keyup', function() {
    atualizarHTML();
});

editor.addEventListener('mouseup', function() {
    atualizarHTML();
});

editor.addEventListener('focus', function() {
    // Remove o texto placeholder se for o primeiro foco
    if (this.innerHTML === '<p>Comece a digitar aqui...</p>') {
        this.innerHTML = '<p><br></p>';
        atualizarHTML();
    }
});

// Inicializa o HTML ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
    atualizarHTML();
    console.log('Editor de texto carregado!');
    console.log('A variável "htmlFinal" contém o HTML do editor.');
    console.log('Para acessar, use: htmlFinal');
});

// Exporta a função e variável para o escopo global (para debug no console)
window.htmlFinal = htmlFinal;
window.atualizarHTML = atualizarHTML;
window.getHTML = function() {
    atualizarHTML();
    return htmlFinal;
};
