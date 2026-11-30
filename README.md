
# 🎮 Cyber Defense AI

![Version](https://img.shields.io/badge/version-0.8.0-blue)
![Python](https://img.shields.io/badge/Python-Backend-yellow)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-orange)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57)
![Phaser](https://img.shields.io/badge/Phaser-Game_Engine-purple)
![Gemini](https://img.shields.io/badge/Google_Gemini-Artificial_Intelligence-4285F4)
![Status](https://img.shields.io/badge/status-in_development-green)

## 📌 Sobre o projeto

Cyber Defense AI é um jogo autoral de RPG 2D em Pixel Art,
voltado à segurança cibernética, investigação digital,
análise de dados e inteligência artificial.

O jogador assume o papel de um analista de segurança
em uma central SOC (Security Operations Center),
investigando incidentes, coletando evidências,
formulando hipóteses e tomando decisões operacionais
em ambientes simulados.

O projeto combina tecnologia, aprendizagem,
inteligência artificial e gamificação para proporcionar
uma experiência educacional interativa.

## 🚀 Funcionalidades

- Menu principal interativo.
- Movimentação e sistema de colisões.
- Dois ambientes exploráveis.
- Cinco missões de segurança cibernética.
- Sistema de experiência e níveis.
- Inventário de evidências digitais.
- Coleta obrigatória de seis evidências por investigação.
- Formulação de hipóteses.
- Correlação de evidências.
- Tomada de decisões operacionais.
- Sistema de avaliação de desempenho.
- Pontuação de 0 a 100.
- Classificações S, A, B, C e D.
- Relatórios detalhados de investigação.
- Histórico de relatórios.
- Persistência de dados no SQLite.
- Assistente virtual CYBER.
- Integração com inteligência artificial generativa.
- Feedback personalizado utilizando Google Gemini.
- Identificação da origem do feedback.
- Sistema de contingência com feedback local.
- Configuração segura da chave de API por variáveis de ambiente.

## 🤖 Inteligência Artificial

A partir da versão 0.8.0, o Cyber Defense AI conta
com integração à inteligência artificial generativa
do Google Gemini.

O assistente virtual CYBER utiliza os resultados
da investigação para gerar feedback contextualizado
sobre o desempenho do jogador.

### Recursos da inteligência artificial

- Análise do diagnóstico apresentado.
- Avaliação das evidências selecionadas.
- Análise da resposta operacional.
- Identificação de acertos e erros.
- Recomendações educacionais de melhoria.
- Feedback personalizado para cada investigação.
- Armazenamento do feedback no banco de dados.

### Modelo utilizado

| Recurso | Tecnologia |
|---|---|
| Provedor | Google Gemini |
| Modelo | Gemini 3.5 Flash-Lite |
| SDK | Google GenAI |
| Integração | Python e Flask |
| Configuração | Python-dotenv |
| Contingência | Motor de feedback local |

A inteligência artificial atua como uma ferramenta
de orientação educacional.

A pontuação, a classificação e a experiência do jogador
são calculadas exclusivamente pelas regras do jogo,
independentemente das respostas geradas pela IA.

Os diálogos convencionais do NPC continuam utilizando
regras programadas.

### 🔄 Sistema de contingência (Fallback)

Caso a API esteja indisponível, apresente erros,
atinja seus limites de utilização ou não esteja
configurada, o sistema utiliza automaticamente
o motor de feedback local.

Essa arquitetura permite que o jogador continue
suas investigações sem depender permanentemente
de serviços externos.

A interface identifica se o feedback foi gerado
pela inteligência artificial ou pelo sistema local.

## 🔎 Sistema de investigação

Cada investigação é dividida em quatro critérios
de avaliação:

| Critério | Pontuação máxima |
|---|---:|
| Coleta de evidências | 20 |
| Diagnóstico do incidente | 30 |
| Correlação de evidências | 20 |
| Resposta operacional | 30 |
| Total | 100 |

O jogador precisa coletar todas as evidências,
selecionar uma hipótese, correlacionar três registros
relevantes e escolher uma resposta operacional.

Ao concluir a investigação, o sistema gera um
relatório detalhado com a avaliação do desempenho
e o feedback educacional do CYBER.

## 🏆 Classificações

| Rank | Pontuação | Desempenho |
|---|---|---|
| S | 90 - 100 | Excepcional |
| A | 80 - 89 | Avançado |
| B | 70 - 79 | Bom |
| C | 60 - 69 | Regular |
| D | 0 - 59 | Necessita aprimoramento |

## 🛡️ Missões

| Operação | Incidente |
|---|---|
| #0042 | Invasão de conta |
| #0043 | Ataque de phishing |
| #0044 | Detecção de malware |
| #0045 | Vazamento de dados |
| #0046 | Ataque de ransomware |

## 🛠️ Tecnologias

| Tecnologia | Aplicação |
|---|---|
| Python | Desenvolvimento back-end |
| Flask | Servidor web e REST API |
| SQLite | Banco de dados |
| JavaScript | Lógica e interatividade |
| Phaser.js | Motor gráfico do jogo |
| HTML5 | Estrutura da interface |
| CSS3 | Estilização e responsividade |
| Google Gemini | Inteligência artificial generativa |
| Google GenAI SDK | Comunicação com a API |
| Python-dotenv | Variáveis de ambiente |
| DBeaver | Consulta e análise do banco de dados |
| Git | Controle de versão |
| GitHub | Versionamento e hospedagem do código |

## 🏗️ Arquitetura

O projeto utiliza uma arquitetura web integrada,
separando a interface, o processamento das regras
do jogo, a persistência dos dados e a geração
de feedback inteligente.

```mermaid
flowchart TD
    A[Jogador] --> B[Interface Web]
    B --> C[JavaScript e Phaser.js]
    C --> D[REST API - Flask]
    D --> E[Motor de Investigação]
    E --> F[(SQLite)]
    E --> G[Assistente CYBER]
    G --> H[Google Gemini API]
    H --> I{Resposta disponível?}
    I -->|Sim| J[Feedback inteligente]
    I -->|Não| K[Feedback local]
    J --> L[Relatório de investigação]
    K --> L
    L --> F
    L --> B
```

## 🗄️ Banco de dados

O projeto utiliza SQLite para armazenar:

- Progresso do jogador.
- Experiência e níveis derivados do XP.
- Missões concluídas.
- Histórico de decisões.
- Evidências coletadas.
- Relatórios de investigação.
- Pontuações e classificações.
- Feedback das investigações.
- Origem do feedback.
- Modelo de inteligência artificial utilizado.

### Principais tabelas

| Tabela | Finalidade |
|---|---|
| progress | Progresso legado |
| players | Informações do jogador |
| mission_progress | Progresso das missões |
| decision_history | Histórico de decisões |
| evidence_inventory | Inventário de evidências |
| investigation_reports | Relatórios de investigação |

O banco de dados também pode ser consultado
e analisado utilizando o DBeaver.

## 📂 Estrutura do projeto

```text
CYBER-DEFENSE-AI/
├── static/
│   ├── assets/
│   │   ├── environment/
│   │   ├── npc/
│   │   └── player/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── game.js
├── templates/
│   └── index.html
├── app.py
├── game.db
├── requirements.txt
├── .env
├── .gitignore
└── README.md
```

Os arquivos `game.db` e `.env` são utilizados
localmente e não devem ser publicados no repositório.

## 🎮 Controles

| Tecla | Ação |
|---|---|
| WASD ou setas | Movimentação |
| E | Interagir e coletar |
| I | Abrir inventário |
| ESC | Fechar interface |

## 💻 Como executar

### 1. Clone o repositório

```bash
git clone https://github.com/jptragino-dev/cyber-defense-ai.git
cd cyber-defense-ai
```

### 2. Crie um ambiente virtual

```bash
python -m venv .venv
```

### 3. Ative o ambiente virtual no Windows

```powershell
.\.venv\Scripts\Activate.ps1
```

### 4. Instale as dependências

```bash
pip install -r requirements.txt
```

### 5. Configure a inteligência artificial (opcional)

Acesse o Google AI Studio:

https://aistudio.google.com/

Crie uma chave de API e, na raiz do projeto,
crie um arquivo chamado `.env`.

Adicione a seguinte variável:

```env
GEMINI_API_KEY=SUA_CHAVE_DE_API
```

Substitua `SUA_CHAVE_DE_API` pela sua chave.

Nunca compartilhe ou publique sua chave de API.

Verifique os limites, a disponibilidade do modelo
e as condições de cobrança do Google Gemini
antes de utilizar o serviço.

A configuração da inteligência artificial é opcional.
Sem uma chave de API, o jogo utiliza automaticamente
o sistema de feedback local.

### 6. Execute a aplicação

```bash
python app.py
```

### 7. Acesse no navegador

http://127.0.0.1:5000/

## 🔐 Segurança

O projeto utiliza práticas de proteção das credenciais
e separação das responsabilidades da aplicação:

- Chave de API armazenada em variáveis de ambiente.
- Arquivo `.env` protegido pelo `.gitignore`.
- Comunicação com a inteligência artificial pelo back-end.
- Validação das decisões pelas regras do jogo.
- Tratamento de falhas na comunicação com a API.
- Sistema de contingência independente da IA.
- Utilização de dados fictícios nas investigações.

A versão atual é destinada à execução local
e ainda não está preparada para produção pública.

## 🧪 Testes realizados

| Teste | Status |
|---|---|
| Movimentação e interação | Validado |
| Coleta de evidências | Validado |
| Sistema de investigação | Validado |
| Cálculo de pontuação | Validado |
| Geração de relatórios | Validado |
| Persistência no SQLite | Validado |
| Comunicação com Gemini | Validado |
| Feedback inteligente | Validado |
| Feedback local em caso de falha | Validado |
| Reativação da inteligência artificial | Validado |

Testes adicionais de desempenho, segurança
e compatibilidade serão realizados antes
do lançamento oficial.

## 📋 Roadmap

- [x] Estrutura inicial
- [x] Pixel Art e colisões
- [x] Banco de dados e progressão
- [x] Sistema de missões
- [x] NPC e diálogos
- [x] Expansão dos ambientes
- [x] Inventário de evidências
- [x] Sistema de investigação
- [x] Diagnóstico e correlação de evidências
- [x] Sistema de pontuação e classificação
- [x] Relatórios de desempenho
- [x] Feedback automatizado do CYBER
- [x] Integração com inteligência artificial
- [x] Feedback inteligente contextualizado
- [x] Sistema de contingência
- [x] Testes de integração com Gemini
- [ ] Áudio e efeitos visuais
- [ ] Trilha sonora
- [ ] Melhorias nas animações
- [ ] Testes finais e otimização
- [ ] Lançamento da versão 1.0

## 📦 Versão atual — V0.8.0

### Artificial Intelligence Update

- Integração com Google Gemini.
- Implementação do Google GenAI SDK.
- Feedback inteligente contextualizado.
- Análise educacional do desempenho.
- Identificação visual da origem do feedback.
- Identificação do modelo de IA utilizado.
- Persistência do feedback inteligente.
- Sistema automático de contingência.
- Proteção da chave de API.
- Atualização das dependências.
- Melhorias na experiência de investigação.

## 📜 Histórico de versões

| Versão | Atualização |
|---|---|
| V0.7.0 | Investigation Update |
| V0.8.0 | Artificial Intelligence Update |

## 🔮 Próximas versões

### V0.9.0 — Experience Update

- Efeitos sonoros.
- Trilha sonora.
- Melhorias visuais.
- Animações.
- Aprimoramento da ambientação.
- Otimização da experiência do jogador.

### V1.0.0 — Official Release

- Revisão geral.
- Testes completos.
- Correção de bugs.
- Revisão de segurança.
- Otimização de desempenho.
- Publicação oficial do jogo.

## ⚠️ Aviso

Todos os dados, registros e incidentes apresentados
são fictícios e destinados exclusivamente
a fins educacionais.

O feedback gerado por inteligência artificial
pode apresentar imprecisões e não substitui
uma análise profissional de segurança cibernética.

A pontuação, a classificação e o XP são calculados
pelas regras internas do jogo.

A utilização da API do Google Gemini está sujeita
aos limites e condições do provedor.

Projeto autoral em desenvolvimento.

## 👨‍💻 Desenvolvedor

**João Pedro Tragino**

GitHub: https://github.com/jptragino-dev

---

Cyber Defense AI — Cybersecurity, Data Analysis,
Artificial Intelligence & Gamification.
