# Sistema de Gerenciamento Acadêmico

Aplicação web acadêmica demonstrativa para cadastro e gerenciamento de alunos e disciplinas. O projeto integra frontend, backend, APIs RESTful e banco de dados SQLite.

## Tecnologias
- HTML5, CSS3 e JavaScript (frontend)
- Node.js e Express (backend)
- SQLite (persistência de dados)
- Fetch API (comunicação frontend/backend)

## Requisitos
- Node.js 18 ou superior
- npm

## Instalação e execução
1. Baixe ou clone este repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/sistema-gerenciamento-academico.git
   cd sistema-gerenciamento-academico
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie a aplicação:
   ```bash
   npm start
   ```
4. Acesse `http://localhost:3000` no navegador.

O arquivo `database.sqlite` e as tabelas são criados automaticamente na primeira execução.

## Funcionalidades
### Alunos
- Cadastrar: nome, e-mail e curso.
- Consultar: listar todos ou consultar um registro pelo ID.
- Atualizar: editar os dados de um aluno.
- Excluir: remover um aluno.

### Disciplinas
- Cadastrar: nome, código e carga horária.
- Consultar: listar todos ou consultar um registro pelo ID.
- Atualizar: editar os dados de uma disciplina.
- Excluir: remover uma disciplina.

## Endpoints REST
| Método | Rota | Operação |
|---|---|---|
| GET | `/api/alunos` | Listar alunos |
| GET | `/api/alunos/:id` | Consultar aluno |
| POST | `/api/alunos` | Cadastrar aluno |
| PUT | `/api/alunos/:id` | Atualizar aluno |
| DELETE | `/api/alunos/:id` | Excluir aluno |
| GET | `/api/disciplinas` | Listar disciplinas |
| GET | `/api/disciplinas/:id` | Consultar disciplina |
| POST | `/api/disciplinas` | Cadastrar disciplina |
| PUT | `/api/disciplinas/:id` | Atualizar disciplina |
| DELETE | `/api/disciplinas/:id` | Excluir disciplina |
| GET | `/api/health` | Verificar API |

### Exemplos de corpo JSON
Aluno:
```json
{ "name": "Ana Souza", "email": "ana@email.com", "course": "Sistemas de Informação" }
```
Disciplina:
```json
{ "name": "Desenvolvimento Web", "code": "DWEB101", "workload": 60 }
```

## Estrutura do projeto
```text
sistema-gerenciamento-academico/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── db.js
│   └── server.js
├── package.json
└── README.md
```

## Arquitetura
- **Apresentação:** arquivos HTML, CSS e JavaScript em `public/`.
- **Negócio/API:** rotas e validações em `src/server.js`.
- **Persistência/dados:** consultas SQL e conexão SQLite em `src/db.js`; arquivo do banco criado na raiz.

## Observações acadêmicas
Este é um projeto didático para demonstração dos conceitos de APIs RESTful, CRUD, separação de responsabilidades e persistência de dados. Antes da apresentação, execute e teste todas as operações localmente. Não utilize dados pessoais reais nos testes.
