# 🎬 Catálogo de Filmes Favoritos

Um sistema completo para gerenciar sua coleção pessoal de filmes favoritos, desenvolvido com **Node.js**, **Express**, **SQLite** e **Bootstrap 5**.

![Catálogo de Filmes](https://img.shields.io/badge/Status-Pronto%20para%20uso-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-18%2B-green) ![SQLite](https://img.shields.io/badge/Database-SQLite-blue) ![Bootstrap](https://img.shields.io/badge/Frontend-Bootstrap%205-purple)

## ✨ Funcionalidades

- 📋 **Visualizar catálogo** - Lista todos os filmes com informações detalhadas
- ➕ **Adicionar filmes** - Formulário completo para novos filmes
- 🔍 **Buscar filmes** - Pesquisa por título, diretor ou gênero
- 🗑️ **Remover filmes** - Exclusão com confirmação
- 📊 **Estatísticas** - Total de filmes, nota média e mais
- 📱 **Design responsivo** - Funciona em computadores, tablets e celulares
- 🎨 **Interface moderna** - Design bonito com animações suaves

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web minimalista
- **SQLite3** - Banco de dados leve e eficiente
- **CORS** - Middleware para comunicação frontend/backend

### Frontend
- **HTML5** - Estrutura semântica
- **CSS3** - Estilos modernos com Flexbox/Grid
- **JavaScript ES6+** - Lógica interativa
- **Bootstrap 5** - Framework CSS responsivo
- **Bootstrap Icons** - Ícones vetoriais

## 📁 Estrutura do Projeto

```
meu-catalogo/
├── backend/
│   ├── db.js           # Configuração do banco SQLite
│   ├── server.js       # Servidor Express com API REST
│   └── filmes.db       # Banco de dados (criado automaticamente)
├── public/
│   ├── index.html      # Interface principal
│   ├── style.css       # Estilos personalizados
│   └── script.js       # Lógica do frontend
├── package.json        # Dependências e scripts
└── README.md          # Documentação (este arquivo)
```

## 🚀 Como Executar

### Pré-requisitos
- **Node.js** 16+ instalado
- **npm** (vem com o Node.js)

### Passo a passo

1. **Clone ou baixe o projeto**
   ```bash
   # Se usar Git
   git clone [url-do-repositorio]
   cd meu-catalogo
   
   # Ou extraia o ZIP baixado
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Execute o servidor**
   ```bash
   npm start
   ```

4. **Abra no navegador**
   ```
   http://localhost:3000
   ```

### Scripts disponíveis

- `npm start` - Executa o servidor em produção
- `npm run dev` - Executa com nodemon (reinicia automaticamente)

## 🎯 Como Usar

### Visualizar Filmes
- Acesse `http://localhost:3000`
- Todos os filmes aparecem automaticamente
- Use as estatísticas para ver informações gerais

### Adicionar Filme
1. Clique em **"Adicionar Filme"**
2. Preencha o formulário:
   - **Título*** (obrigatório)
   - **Diretor*** (obrigatório)
   - **Ano*** (obrigatório)
   - **Gênero*** (obrigatório)
   - **Nota*** (0-10, obrigatório)
   - **URL do Poster** (opcional)
   - **Sinopse** (opcional)
3. Clique em **"Salvar Filme"**

### Buscar Filmes
1. Digite no campo de busca
2. A busca funciona em tempo real
3. Pesquisa por: título, diretor ou gênero
4. Use **"Limpar"** para ver todos os filmes

### Remover Filme
1. Clique no ícone da lixeira no filme
2. Confirme a exclusão
3. O filme será removido permanentemente

## 🔧 API REST

O backend oferece uma API REST completa:

### Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/filmes` | Lista todos os filmes |
| `GET` | `/api/filmes/:id` | Busca filme por ID |
| `POST` | `/api/filmes` | Adiciona novo filme |
| `DELETE` | `/api/filmes/:id` | Remove filme |
| `GET` | `/api/filmes/buscar/:termo` | Busca por termo |

### Exemplo de uso

```javascript
// Buscar todos os filmes
fetch('/api/filmes')
  .then(response => response.json())
  .then(data => console.log(data.dados));

// Adicionar filme
fetch('/api/filmes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    titulo: 'Inception',
    diretor: 'Christopher Nolan',
    ano: 2010,
    genero: 'Ficção Científica',
    nota: 9.0
  })
});