// 🎬 JavaScript para o Catálogo de Filmes
// Este arquivo gerencia toda a interação do frontend

// Configurações da API
const API_BASE = '/api';

// Elementos do DOM que serão manipulados
const elementos = {
  listaFilmes: document.getElementById('listaFilmes'),
  loading: document.getElementById('loading'),
  alertas: document.getElementById('alertas'),
  semFilmes: document.getElementById('semFilmes'),
  estatisticas: document.getElementById('estatisticas'),
  totalFilmes: document.getElementById('totalFilmes'),
  notaMedia: document.getElementById('notaMedia'),
  ultimoAno: document.getElementById('ultimoAno'),
  inputBusca: document.getElementById('inputBusca'),
  btnBuscar: document.getElementById('btnBuscar'),
  btnLimparBusca: document.getElementById('btnLimparBusca'),
  formNovoFilme: document.getElementById('formNovoFilme'),
  modalNovoFilme: document.getElementById('modalNovoFilme')
};

// Variável para armazenar todos os filmes
let todosFilmes = [];
let filmesExibidos = [];

// 🚀 Inicializar a aplicação quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
  console.log('🎬 Catálogo de Filmes inicializado!');
  
  // Configurar event listeners
  configurarEventListeners();
  
  // Carregar filmes inicial
  carregarFilmes();
});

// 📡 Função para carregar filmes da API
async function carregarFilmes() {
  try {
    mostrarLoading(true);
    limparAlertas();
    
    console.log('📡 Buscando filmes da API...');
    
    const response = await fetch(`${API_BASE}/filmes`);
    const dados = await response.json();
    
    if (!response.ok) {
      throw new Error(dados.erro || 'Erro ao carregar filmes');
    }
    
    console.log(`✅ ${dados.dados.length} filmes carregados`);
    
    // Armazenar filmes
    todosFilmes = dados.dados;
    filmesExibidos = [...todosFilmes];
    
    // Atualizar interface
    renderizarFilmes(filmesExibidos);
    atualizarEstatisticas(filmesExibidos);
    
  } catch (error) {
    console.error('❌ Erro ao carregar filmes:', error);
    mostrarAlerta('Erro ao carregar filmes: ' + error.message, 'danger');
  } finally {
    mostrarLoading(false);
  }
}

// 🎨 Função para renderizar lista de filmes na interface
function renderizarFilmes(filmes) {
  console.log(`🎨 Renderizando ${filmes.length} filmes...`);
  
  // Limpar container
  elementos.listaFilmes.innerHTML = '';
  
  // Verificar se há filmes
  if (filmes.length === 0) {
    elementos.semFilmes.style.display = 'block';
    elementos.estatisticas.style.display = 'none';
    return;
  }
  
  elementos.semFilmes.style.display = 'none';
  elementos.estatisticas.style.display = 'flex';
  
  // Criar cards para cada filme
  filmes.forEach(filme => {
    const cardFilme = criarCardFilme(filme);
    elementos.listaFilmes.appendChild(cardFilme);
  });
}

// 🃏 Função para criar card individual de filme
function criarCardFilme(filme) {
  const col = document.createElement('div');
  col.className = 'col-md-6 col-lg-4 col-xl-3 mb-4';
  
  // Formatear nota com estrelas
  const estrelas = '★'.repeat(Math.floor(filme.nota / 2)) + 
                   '☆'.repeat(5 - Math.floor(filme.nota / 2));
  
  // Criar HTML do card
  col.innerHTML = `
    <div class="card h-100">
      <div class="poster-container">
        ${filme.poster ? 
          `<img src="${filme.poster}" class="poster-img" alt="Poster de ${filme.titulo}" 
               onerror="this.parentElement.innerHTML='<div class=poster-placeholder><i class=bi bi-film></i></div>'">` :
          `<div class="poster-placeholder"><i class="bi bi-film"></i></div>`
        }
      </div>
      
      <div class="card-body">
        <h5 class="card-title">${filme.titulo}</h5>
        <h6 class="card-subtitle">por ${filme.diretor}</h6>
        
        <div class="d-flex flex-wrap gap-2 mb-2">
          <span class="badge badge-ano">${filme.ano}</span>
          <span class="badge bg-secondary">${filme.genero}</span>
        </div>
        
        <div class="rating mb-2">
          <span class="estrelas text-warning">${estrelas}</span>
          <span class="nota-valor">${filme.nota}/10</span>
        </div>
        
        ${filme.sinopse ? 
          `<p class="card-text sinopse-texto">${filme.sinopse}</p>` : 
          '<p class="card-text text-muted"><em>Sem sinopse disponível</em></p>'
        }
        
        <div class="mt-auto pt-2">
          <button class="btn btn-sm btn-outline-danger float-end" 
                  onclick="confirmarDelecao(${filme.id}, '${filme.titulo.replace(/'/g, "\\'")}')">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
  
  return col;
}

// 📊 Função para atualizar estatísticas
function atualizarEstatisticas(filmes) {
  if (filmes.length === 0) {
    elementos.totalFilmes.textContent = '0';
    elementos.notaMedia.textContent = '0.0';
    elementos.ultimoAno.textContent = '-';
    return;
  }
  
  // Total de filmes
  elementos.totalFilmes.textContent = filmes.length;
  
  // Nota média
  const somaNotas = filmes.reduce((soma, filme) => soma + parseFloat(filme.nota), 0);
  const media = (somaNotas / filmes.length).toFixed(1);
  elementos.notaMedia.textContent = media;
  
  // Filme mais recente
  const anosOrdenados = filmes.map(f => f.ano).sort((a, b) => b - a);
  elementos.ultimoAno.textContent = anosOrdenados[0] || '-';
}

// 🔍 Função para buscar filmes
function buscarFilmes() {
  const termo = elementos.inputBusca.value.toLowerCase().trim();
  
  console.log(`🔍 Buscando por: "${termo}"`);
  
  if (termo === '') {
    // Se busca vazia, mostrar todos os filmes
    filmesExibidos = [...todosFilmes];
  } else {
    // Filtrar filmes localmente
    filmesExibidos = todosFilmes.filter(filme => 
      filme.titulo.toLowerCase().includes(termo) ||
      filme.diretor.toLowerCase().includes(termo) ||
      filme.genero.toLowerCase().includes(termo)
    );
  }
  
  console.log(`✅ ${filmesExibidos.length} filmes encontrados`);
  
  renderizarFilmes(filmesExibidos);
  atualizarEstatisticas(filmesExibidos);
  
  // Mostrar alerta se nenhum resultado
  if (filmesExibidos.length === 0 && termo !== '') {
    mostrarAlerta(`Nenhum filme encontrado para "${termo}"`, 'warning');
  }
}

// 🧹 Função para limpar busca
function limparBusca() {
  elementos.inputBusca.value = '';
  filmesExibidos = [...todosFilmes];
  renderizarFilmes(filmesExibidos);
  atualizarEstatisticas(filmesExibidos);
  limparAlertas();
  console.log('🧹 Busca limpa');
}

// ➕ Função para adicionar novo filme
async function adicionarFilme(dadosFilme) {
  try {
    mostrarLoading(true);
    limparAlertas();
    
    console.log('➕ Adicionando novo filme:', dadosFilme);
    
    const response = await fetch(`${API_BASE}/filmes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dadosFilme)
    });
    
    const resultado = await response.json();
    
    if (!response.ok) {
      throw new Error(resultado.erro || 'Erro ao adicionar filme');
    }
    
    console.log('✅ Filme adicionado:', resultado.dados);
    
    // Atualizar lista local
    todosFilmes.unshift(resultado.dados); // Adicionar no início
    filmesExibidos = [...todosFilmes];
    
    // Atualizar interface
    renderizarFilmes(filmesExibidos);
    atualizarEstatisticas(filmesExibidos);
    
    // Fechar modal e limpar formulário
    const modalBootstrap = bootstrap.Modal.getInstance(elementos.modalNovoFilme);
    modalBootstrap.hide();
    elementos.formNovoFilme.reset();
    
    // Mostrar sucesso
    mostrarAlerta('🎬 Filme adicionado com sucesso!', 'success');
    
  } catch (error) {
    console.error('❌ Erro ao adicionar filme:', error);
    mostrarAlerta('Erro ao adicionar filme: ' + error.message, 'danger');
  } finally {
    mostrarLoading(false);
  }
}

// 🗑️ Função para confirmar deleção
function confirmarDelecao(id, titulo) {
  const confirmacao = confirm(`Tem certeza que deseja deletar o filme "${titulo}"?\n\nEsta ação não pode ser desfeita.`);
  
  if (confirmacao) {
    deletarFilme(id);
  }
}

// 🗑️ Função para deletar filme
async function deletarFilme(id) {
  try {
    mostrarLoading(true);
    limparAlertas();
    
    console.log(`🗑️ Deletando filme ID: ${id}`);
    
    const response = await fetch(`${API_BASE}/filmes/${id}`, {
      method: 'DELETE'
    });
    
    const resultado = await response.json();
    
    if (!response.ok) {
      throw new Error(resultado.erro || 'Erro ao deletar filme');
    }
    
    console.log('✅ Filme deletado com sucesso');
    
    // Remover da lista local
    todosFilmes = todosFilmes.filter(filme => filme.id !== id);
    filmesExibidos = filmesExibidos.filter(filme => filme.id !== id);
    
    // Atualizar interface
    renderizarFilmes(filmesExibidos);
    atualizarEstatisticas(filmesExibidos);
    
    // Mostrar sucesso
    mostrarAlerta('🗑️ Filme deletado com sucesso!', 'success');
    
  } catch (error) {
    console.error('❌ Erro ao deletar filme:', error);
    mostrarAlerta('Erro ao deletar filme: ' + error.message, 'danger');
  } finally {
    mostrarLoading(false);
  }
}

// 🎯 Configurar todos os event listeners
function configurarEventListeners() {
  // Busca
  elementos.btnBuscar.addEventListener('click', buscarFilmes);
  elementos.btnLimparBusca.addEventListener('click', limparBusca);
  elementos.inputBusca.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      buscarFilmes();
    }
  });
  
  // Formulário de novo filme
  elementos.formNovoFilme.addEventListener('submit', function(e) {
    e.preventDefault(); // Impedir envio padrão do formulário
    
    // Coletar dados do formulário
    const dadosFilme = {
      titulo: document.getElementById('titulo').value.trim(),
      diretor: document.getElementById('diretor').value.trim(),
      ano: parseInt(document.getElementById('ano').value),
      genero: document.getElementById('genero').value,
      nota: parseFloat(document.getElementById('nota').value),
      poster: document.getElementById('poster').value.trim() || null,
      sinopse: document.getElementById('sinopse').value.trim() || null
    };
    
    // Validações básicas
    if (!dadosFilme.titulo || !dadosFilme.diretor || !dadosFilme.genero) {
      mostrarAlerta('Por favor, preencha todos os campos obrigatórios.', 'warning');
      return;
    }
    
    if (dadosFilme.nota < 0 || dadosFilme.nota > 10) {
      mostrarAlerta('A nota deve estar entre 0 e 10.', 'warning');
      return;
    }
    
    // Adicionar filme
    adicionarFilme(dadosFilme);
  });
  
  // Reset do modal quando abrir
  elementos.modalNovoFilme.addEventListener('show.bs.modal', function() {
    elementos.formNovoFilme.reset();
    limparAlertas();
  });
  
  console.log('🎯 Event listeners configurados');
}

// 🔄 Função para mostrar/esconder loading
function mostrarLoading(mostrar) {
  elementos.loading.classList.toggle('d-none', !mostrar);
}

// 🚨 Função para mostrar alertas
function mostrarAlerta(mensagem, tipo = 'info') {
  const alerta = document.createElement('div');
  alerta.className = `alert alert-${tipo} alert-dismissible fade show`;
  alerta.innerHTML = `
    ${mensagem}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  
  elementos.alertas.appendChild(alerta);
  
  // Auto-remover após 5 segundos
  setTimeout(() => {
    if (alerta.parentNode) {
      alerta.remove();
    }
  }, 5000);
}

// 🧹 Função para limpar alertas
function limparAlertas() {
  elementos.alertas.innerHTML = '';
}

// 🎲 Funções utilitárias
const utils = {
  // Formatar data
  formatarData: (dataString) => {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR');
  },
  
  // Truncar texto
  truncarTexto: (texto, limite) => {
    if (texto.length <= limite) return texto;
    return texto.substring(0, limite) + '...';
  },
  
  // Validar URL
  validarURL: (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
};

// 🐛 Debug helpers (apenas para desenvolvimento)
if (window.location.hostname === 'localhost') {
  window.catalogoDebug = {
    todosFilmes: () => todosFilmes,
    filmesExibidos: () => filmesExibidos,
    recarregar: carregarFilmes,
    elementos: elementos,
    utils: utils
  };
  
  console.log('🐛 Debug helpers disponíveis em window.catalogoDebug');
}