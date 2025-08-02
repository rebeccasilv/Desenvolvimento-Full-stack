const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Garantir que o diretório existe
const dbDir = __dirname;
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Caminho para o arquivo do banco de dados
const dbPath = path.join(__dirname, 'filmes.db');

console.log(`📂 Caminho do banco: ${dbPath}`);

// Criar conexão com o banco
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Erro ao conectar com SQLite:', err.message);
    console.error('📂 Caminho tentado:', dbPath);
    console.error('📁 Diretório atual:', __dirname);
    console.error('🔍 Verificar permissões de escrita no diretório');
    return;
  }
  
  console.log('✅ Conectado ao banco SQLite');
  console.log(`📍 Banco localizado em: ${dbPath}`);
  
  // Configurar SQLite apenas após conexão bem-sucedida
  db.configure('busyTimeout', 30000);
  
  // Executar configurações em série após conexão estabelecida
  db.serialize(() => {
    db.run('PRAGMA foreign_keys = ON');
    db.run('PRAGMA journal_mode = WAL');
    
    console.log('🔧 Verificando estrutura do banco...');
    
    // Criar tabela de filmes se não existir
    db.run(`
      CREATE TABLE IF NOT EXISTS filmes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL CHECK(length(titulo) > 0),
        diretor TEXT NOT NULL CHECK(length(diretor) > 0),
        ano INTEGER NOT NULL CHECK(ano >= 1900 AND ano <= 2030),
        genero TEXT NOT NULL CHECK(length(genero) > 0),
        nota REAL NOT NULL CHECK(nota >= 0 AND nota <= 10),
        poster TEXT,
        sinopse TEXT,
        data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('❌ Erro ao criar tabela:', err.message);
        return;
      }
      
      console.log('✅ Tabela "filmes" pronta');
      
      // Verificar se há dados na tabela
      db.get("SELECT COUNT(*) as count FROM filmes", (err, row) => {
        if (err) {
          console.error('❌ Erro ao contar filmes:', err.message);
          return;
        }
        
        console.log(`📊 Total de filmes no banco: ${row.count}`);
        
        // Inserir filmes de exemplo se a tabela estiver vazia
        if (row.count === 0) {
          console.log('📽️ Inserindo filmes de exemplo...');
          inserirFilmesExemplo();
        }
      });
    });
  });
});

// Função para inserir filmes de exemplo
function inserirFilmesExemplo() {
  const filmesExemplo = [
    {
      titulo: 'O Poderoso Chefão',
      diretor: 'Francis Ford Coppola',
      ano: 1972,
      genero: 'Drama',
      nota: 9.2,
      poster: 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
      sinopse: 'A saga de uma família mafiosa italiana nos Estados Unidos.'
    },
    {
      titulo: 'Pulp Fiction',
      diretor: 'Quentin Tarantino',
      ano: 1994,
      genero: 'Crime',
      nota: 8.9,
      poster: 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
      sinopse: 'Histórias entrelaçadas de crime em Los Angeles.'
    },
    {
      titulo: 'Cidade de Deus',
      diretor: 'Fernando Meirelles',
      ano: 2002,
      genero: 'Drama',
      nota: 8.6,
      poster: 'https://image.tmdb.org/t/p/w500/k7eYdcdYEZBKeKhYmwVFaQZh8j.jpg',
      sinopse: 'A vida na favela carioca através dos olhos de um jovem fotógrafo.'
    },
    {
      titulo: 'Parasita',
      diretor: 'Bong Joon-ho',
      ano: 2019,
      genero: 'Thriller',
      nota: 8.5,
      poster: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
      sinopse: 'Uma família pobre infiltra-se na vida de uma família rica.'
    },
    {
      titulo: 'A Origem',
      diretor: 'Christopher Nolan',
      ano: 2010,
      genero: 'Ficção Científica',
      nota: 8.8,
      poster: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
      sinopse: 'Um ladrão que invade sonhos recebe a tarefa de plantar uma ideia.'
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO filmes (titulo, diretor, ano, genero, nota, poster, sinopse)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  let filmesInseridos = 0;
  let erros = 0;

  filmesExemplo.forEach((filme, index) => {
    stmt.run([
      filme.titulo, 
      filme.diretor, 
      filme.ano, 
      filme.genero, 
      filme.nota, 
      filme.poster, 
      filme.sinopse
    ], function(err) {
      if (err) {
        console.error(`❌ Erro ao inserir filme "${filme.titulo}":`, err.message);
        erros++;
      } else {
        console.log(`✅ Filme "${filme.titulo}" inserido com ID ${this.lastID}`);
        filmesInseridos++;
      }
      
      // Verificar se todos os filmes foram processados
      if (filmesInseridos + erros === filmesExemplo.length) {
        console.log(`📊 Filmes inseridos: ${filmesInseridos}, Erros: ${erros}`);
      }
    });
  });

  stmt.finalize((err) => {
    if (err) {
      console.error('❌ Erro ao finalizar inserção:', err.message);
    } else {
      console.log('✅ Inserção de filmes de exemplo concluída!');
    }
  });
}

// Função para verificar integridade do banco
function verificarIntegridade() {
  db.get("PRAGMA integrity_check", (err, row) => {
    if (err) {
      console.error('❌ Erro ao verificar integridade:', err.message);
    } else {
      console.log('🔍 Integridade do banco:', row.integrity_check);
    }
  });
}

// Verificar integridade apenas se o banco estiver conectado
setTimeout(() => {
  if (db && !db.open) {
    verificarIntegridade();
  }
}, 2000);

// Função para fechar conexão de forma segura
db.closeConnection = function(callback) {
  db.close((err) => {
    if (err) {
      console.error('❌ Erro ao fechar banco:', err.message);
    } else {
      console.log('✅ Conexão com banco fechada');
    }
    if (callback) callback(err);
  });
};

// Tratamento de erros não capturados do banco
db.on('error', (err) => {
  console.error('❌ Erro do banco de dados:', err);
});

// Log de debug para desenvolvimento
if (process.env.NODE_ENV === 'development') {
  db.on('trace', (sql) => {
    console.log('🔍 SQL executado:', sql);
  });
}

module.exports = db;