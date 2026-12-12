
import { artigos } from './dados.js';

const terminal = document.getElementById("terminal");
const text = "welcome to wired... loading fragments";

let motorDeEscrever;

// Estado do conteúdo atualmente aberto
let artigoAtual = null;
let elementoAtual = null;

// Coloca um texto inicial com o cursor
terminal.innerHTML = "<span class='cursor'>$</span>";

function type() {
  clearInterval(motorDeEscrever);
  let i = 0;

  motorDeEscrever = setInterval(() => {
    if (i < text.length) {
      terminal.innerHTML =
        text.substring(0, i + 1) + "<span class='cursor'>_</span>";
      i++;
    } else {
      clearInterval(motorDeEscrever);
      terminal.innerHTML = text + "<span class='cursor'>_</span>";
    }
  }, 50);
}

terminal.addEventListener("mouseenter", type);


// Carrega, abre ou recolhe um artigo
async function loadContent(id, elemento = null) {
  const viewport = document.getElementById('content-viewport');
  const btn = document.getElementById('voidbutton');

  // Se o mesmo artigo estiver aberto, recolhe
  if (
    viewport.style.display === 'block' &&
    viewport.dataset.articleId === id
  ) {
    viewport.style.display = 'none';
    btn.style.display = 'none';

    // Limpa o conteúdo visual
    viewport.innerHTML = '';

    // Remove a identificação do artigo aberto
    viewport.dataset.articleId = '';

    artigoAtual = null;

    // Volta suavemente à fragmento clicada
    const destino = elemento || elementoAtual;

    if (destino) {
      destino.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }

    elementoAtual = null;

    // Remove o hash sem recarregar a página
    history.pushState(
      {},
      '',
      window.location.pathname + window.location.search
    );

    return;
  }

  // Registra o artigo e a origem do clique
  artigoAtual = id;

  if (elemento) {
    elementoAtual = elemento;
  }

  let post = artigos[id];

  if (post) {
    renderizar(post);
  } else {
    try {
      const response = await fetch(`articles/${id}.json`);

      if (!response.ok) {
        throw new Error("Não encontrado");
      }

      post = await response.json();
      renderizar(post);

    } catch (error) {
      viewport.innerHTML = `
        <div style="text-align: center; color: white; padding: 20px;">
          <h2>Artigo não encontrado!</h2>
          <img
            src="imagens/lain404.png"
            alt="Erro 404"
            style="max-width: 100%; margin: 20px 0;"
          >
          <p>O código "${id}" não corresponde a nenhum conteúdo disponível.</p>
        </div>
      `;

      viewport.style.background = 'black';
      viewport.style.display = 'block';
      viewport.dataset.articleId = id;

      viewport.scrollIntoView({
        behavior: 'smooth'
      });

      btn.style.display = 'block';
    }
  }

  // Renderiza o artigo no viewport
  function renderizar(conteudo) {
    const dicionarioCategorias = {
      'rev': 'Reverse Engineering',
      'pwn': 'Exploitation (Pwn)',
      'artf': 'Digital Forensics & Artifacts',
      'mal': 'Malware Analysis',
      'sys': 'System Internals',
      'lab': 'Code Experiments',
      'tool': 'Utilitaries',
      'int': 'Introduction',
      'web': 'Web Security'
    };

    const sigla = conteudo.category.toLowerCase();
    const nomeCompleto = dicionarioCategorias[sigla] || sigla;

    const categoriaFormatada = `${nomeCompleto.toUpperCase()}//`;

    viewport.innerHTML = `
      <span class="categoria-topo">${categoriaFormatada}</span>
      <h2>${conteudo.title}</h2>
      <small>Publicado em: ${conteudo.date}</small>
      <div class="texto-artigo">
        ${conteudo.content}
      </div>
    `;

    viewport.style.background = 'black';
    viewport.style.display = 'block';
    viewport.dataset.articleId = id;

    viewport.scrollIntoView({
      behavior: 'smooth'
    });

    btn.style.display = 'block';
  }
}


// Trata os cliques nos artigos
document.addEventListener('click', event => {
  const link = event.target.closest('.fragment a');

  if (!link) return;

  event.preventDefault();

  const id = link.getAttribute('href').slice(1);
  const elemento = link.closest('.fragment');

  loadContent(id, elemento);
});


// Carrega artigos quando a URL contém um hash
function handleRouting() {
  const articleId = window.location.hash.slice(1);

  if (articleId && artigos[articleId]) {
    loadContent(articleId);
  }
}

window.addEventListener('load', handleRouting);


// Botão para fechar o artigo e voltar ao topo
function backButton() {
  const viewport = document.getElementById('content-viewport');
  const btn = document.getElementById('voidbutton');

  viewport.innerHTML = '';
  viewport.style.background = 'transparent';
  viewport.style.display = 'none';
  viewport.dataset.articleId = '';

  btn.style.display = 'none';

  artigoAtual = null;
  elementoAtual = null;

  history.pushState(
    {},
    '',
    window.location.pathname + window.location.search
  );

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}


// Texto animado do meio da página
const voidtext = document.getElementById("middle-info");
let j = 0;

function type2() {
  const text2 = "you are already inside[...]";

  if (j < text2.length) {
    voidtext.innerHTML += text2.charAt(j);
    j++;
    setTimeout(type2, 25);
  } else {
    voidtext.innerHTML += '<span class="cursor"></span>';
  }
}

type2();


// Torna as funções acessíveis ao HTML
window.loadContent = loadContent;
window.backButton = backButton;
