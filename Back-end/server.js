const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Verificar se o módulo db está funcionando
let db;
try {
  db = require('./db');
  console.log('✅ Módulo db carregado com sucesso');
} catch (error) {
  console.error('❌ Erro ao carregar módulo db:', error.message);
  process.exit(1);
}

// Middlewares
app.use(cors()); 
app.use(express.json({ limit: '10mb' }));

// Middleware para servir arquivos estáticos
const publicPath = path.join(__dirname, 'public');
console.log(`📂 Servindo arquivos estáticos de: ${publicPath}`);
app.use(express.static(publicPath));

// Middleware para debug de requisições
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.url}`);
  next();
});

// Middleware para tratamento de erros de JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('❌ Erro de JSON:', err.message);
    return res.status(400).json({ erro: 'JSON inválido' });
  }
  next(err);
});

// 🏠 ROTA PRINCIPAL - Servir o frontend
app.get('/', (req, res) => {
  console.log('🏠 Servindo página principal');
  const indexPath = path.join(__dirname, 'public', 'index.html');
  
  // Verificar se o arquivo existe
  if (require('fs').existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    console.error('❌ Arquivo index.html não encontrado em:', indexPath);
    res.status(404).send(`
      <h1>Erro: Arquivo index.html não encontrado</h1>
      <p>Procurado em: ${indexPath}</p>
      <p>Verifique se o arquivo está na pasta 'public'</p>
    `);
  }
});

// 📋 GET /api/filmes - Buscar todos os filmes
app.get('/api/filmes', (req, res) => {
  console.log('📡 GET /api/filmes - Buscando todos os filmes...');
  
  if (!db) {
    console.error('❌ Banco de dados não disponível');
    return res.status(500).json({ 
      erro: 'Erro interno do servidor - banco não disponível' 
    });
  }
  
  db.all('SELECT * FROM filmes ORDER BY data_criacao DESC', (err, rows) => {
    if (err) {
      console.error('❌ Erro ao buscar filmes:', err.message);
      return res.status(500).json({ 
        erro: 'Erro interno do servidor',
        detalhes: err.message 
      });
    }
    
    console.log(`✅ ${rows ? rows.length : 0} filmes encontrados`);
    
    // Garantir que a resposta seja válida
    const resposta = {
      sucesso: true,
      dados: rows || [],
      total: rows ? rows.length : 0
    };
    
    res.json(resposta);
  });
});

// 🎬 GET /api/filmes/:id - Buscar filme específico
app.get('/api/filmes/:id', (req, res) => {
  const id = req.params.id;
  console.log(`📡 GET /api/filmes/${id} - Buscando filme específico...`);
  
  // Validar se ID é um número
  if (isNaN(id)) {
    return res.status(400).json({ erro: 'ID deve ser um número válido' });
  }
  
  if (!db) {
    return res.status(500).json({ erro: 'Banco de dados não disponível' });
  }
  
  db.get('SELECT * FROM filmes WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('❌ Erro ao buscar filme:', err.message);
      return res.status(500).json({ 
        erro: 'Erro interno do servidor' 
      });
    }
    
    if (!row) {
      return res.status(404).json({ 
        erro: 'Filme não encontrado' 
      });
    }
    
    console.log(`✅ Filme encontrado: ${row.titulo}`);
    res.json({
      sucesso: true,
      dados: row
    });
  });
});

// ➕ POST /api/filmes - Adicionar novo filme
app.post('/api/filmes', (req, res) => {
  console.log('📡 POST /api/filmes - Adicionando novo filme...');
  console.log('Dados recebidos:', req.body);
  
  if (!db) {
    return res.status(500).json({ erro: 'Banco de dados não disponível' });
  }
  
  const { titulo, diretor, ano, genero, nota, poster, sinopse } = req.body;
  
  // Validação mais rigorosa
  if (!titulo || !diretor || !ano || !genero || nota === undefined || nota === null) {
    return res.status(400).json({
      erro: 'Campos obrigatórios: titulo, diretor, ano, genero, nota',
      recebido: { titulo, diretor, ano, genero, nota }
    });
  }
  
  // Validar tipos
  if (typeof titulo !== 'string' || typeof diretor !== 'string') {
    return res.status(400).json({
      erro: 'Titulo e diretor devem ser strings'
    });
  }
  
  const anoNum = parseInt(ano);
  const notaNum = parseFloat(nota);
  
  if (isNaN(anoNum) || anoNum < 1900 || anoNum > 2030) {
    return res.status(400).json({
      erro: 'Ano deve ser um número entre 1900 e 2030'
    });
  }
  
  if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) {
    return res.status(400).json({
      erro: 'A nota deve ser um número entre 0 e 10'
    });
  }
  
  // Inserir no banco
  const sql = `
    INSERT INTO filmes (titulo, diretor, ano, genero, nota, poster, sinopse)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(sql, [titulo, diretor, anoNum, genero, notaNum, poster || null, sinopse || null], function(err) {
    if (err) {
      console.error('❌ Erro ao inserir filme:', err.message);
      return res.status(500).json({
        erro: 'Erro ao salvar filme',
        detalhes: err.message
      });
    }
    
    console.log(`✅ Filme "${titulo}" adicionado com ID ${this.lastID}`);
    
    // Retornar o filme criado
    db.get('SELECT * FROM filmes WHERE id = ?', [this.lastID], (err, row) => {
      if (err) {
        console.error('❌ Erro ao recuperar filme criado:', err.message);
        return res.status(500).json({ erro: 'Erro ao recuperar filme criado' });
      }
      
      res.status(201).json({
        sucesso: true,
        mensagem: 'Filme adicionado com sucesso!',
        dados: row
      });
    });
  });
});

// 🗑️ DELETE /api/filmes/:id - Deletar filme
app.delete('/api/filmes/:id', (req, res) => {
  const id = req.params.id;
  console.log(`📡 DELETE /api/filmes/${id} - Deletando filme...`);
  
  // Validar se ID é um número
  if (isNaN(id)) {
    return res.status(400).json({ erro: 'ID deve ser um número válido' });
  }
  
  if (!db) {
    return res.status(500).json({ erro: 'Banco de dados não disponível' });
  }
  
  db.run('DELETE FROM filmes WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('❌ Erro ao deletar filme:', err.message);
      return res.status(500).json({
        erro: 'Erro ao deletar filme',
        detalhes: err.message
      });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({
        erro: 'Filme não encontrado'
      });
    }
    
    console.log(`✅ Filme com ID ${id} deletado`);
    res.json({
      sucesso: true,
      mensagem: 'Filme deletado com sucesso!'
    });
  });
});

// 🔍 GET /api/filmes/buscar/:termo - Buscar filmes por termo
app.get('/api/filmes/buscar/:termo', (req, res) => {
  const termo = req.params.termo;
  console.log(`📡 GET /api/filmes/buscar/${termo} - Buscando filmes...`);
  
  if (!termo || termo.trim() === '') {
    return res.status(400).json({ erro: 'Termo de busca é obrigatório' });
  }
  
  if (!db) {
    return res.status(500).json({ erro: 'Banco de dados não disponível' });
  }
  
  const sql = `
    SELECT * FROM filmes 
    WHERE titulo LIKE ? OR diretor LIKE ? OR genero LIKE ?
    ORDER BY nota DESC
  `;
  
  const termoBusca = `%${termo}%`;
  
  db.all(sql, [termoBusca, termoBusca, termoBusca], (err, rows) => {
    if (err) {
      console.error('❌ Erro na busca:', err.message);
      return res.status(500).json({ 
        erro: 'Erro na busca',
        detalhes: err.message 
      });
    }
    
    console.log(`✅ ${rows ? rows.length : 0} filmes encontrados para "${termo}"`);
    res.json({
      sucesso: true,
      dados: rows || [],
      termo: termo,
      total: rows ? rows.length : 0
    });
  });
});

// Middleware para rotas não encontradas
app.use('*', (req, res) => {
  console.log(`❌ Rota não encontrada: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    erro: 'Rota não encontrada',
    rota: req.originalUrl 
  });
});

// Tratamento de erros globais
app.use((err, req, res, next) => {
  console.error('❌ Erro global:', err);
  res.status(500).json({
    erro: 'Erro interno do servidor',
    detalhes: err.message
  });
});

// Verificar se a porta está disponível antes de iniciar
const server = app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📱 Acesse o catálogo de filmes no navegador!`);
  console.log(`📂 Servindo arquivos de: ${publicPath}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Porta ${PORT} já está em uso!`);
    console.log('💡 Tente uma porta diferente ou feche o processo que está usando a porta');
    console.log('💡 Para matar processos na porta 3000: lsof -ti:3000 | xargs kill -9');
  } else {
    console.error('❌ Erro do servidor:', err);
  }
  process.exit(1);
});

// Fechar conexão do banco ao encerrar
const gracefulShutdown = (signal) => {
  console.log(`\n🔄 Recebido ${signal}, encerrando servidor...`);
  
  server.close(() => {
    console.log('🛑 Servidor HTTP fechado');
    
    if (db && db.closeConnection) {
      db.closeConnection((err) => {
        if (err) {
          console.error('❌ Erro ao fechar banco:', err.message);
        } else {
          console.log('✅ Conexão com banco fechada');
        }
        process.exit(err ? 1 : 0);
      });
    } else {
      process.exit(0);
    }
  });
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));