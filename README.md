
# 🎮 Cyber Defense AI

![Version](https://img.shields.io/badge/version-0.7.0-blue)
![Python](https://img.shields.io/badge/Python-Backend-yellow)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-orange)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57)
![Phaser](https://img.shields.io/badge/Phaser-Game_Engine-purple)
![Status](https://img.shields.io/badge/status-in_development-green)

## 📌 Sobre o projeto

Cyber Defense AI é um jogo autoral de RPG 2D em Pixel Art,
voltado à segurança cibernética, investigação digital
e análise de dados.

O jogador assume o papel de um analista de segurança
em uma central SOC (Security Operations Center),
investigando incidentes, coletando evidências,
formulando hipóteses e tomando decisões operacionais
em ambientes simulados.

O projeto tem como objetivo combinar tecnologia,
aprendizagem e gamificação.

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
- Assistente virtual CYBER com diálogos e feedback.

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
relatório detalhado com a avaliação do desempenho.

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

- Python
- Flask
- SQLite
- JavaScript
- Phaser.js
- HTML5
- CSS3
- REST API
- Git e GitHub

## 🗄️ Banco de dados

O projeto utiliza SQLite para armazenar:

- Progresso do jogador.
- Experiência e níveis derivados do XP.
- Missões concluídas.
- Histórico de decisões.
- Evidências coletadas.
- Relatórios de investigação.
- Pontuações e classificações.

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
├── .gitignore
└── README.md
```

O arquivo game.db é gerado localmente pela aplicação
e não precisa ser publicado no repositório.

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

### 5. Execute a aplicação

```bash
python app.py
```

### 6. Acesse no navegador

http://127.0.0.1:5000/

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
- [ ] Integração com inteligência artificial
- [ ] Áudio e efeitos visuais
- [ ] Testes finais e otimização
- [ ] Lançamento da versão 1.0

## 📦 Versão atual — V0.7.0

### Investigation Update

- Novo terminal de investigação.
- Coleta obrigatória de evidências.
- Sistema de diagnóstico de incidentes.
- Correlação de evidências digitais.
- Avaliação de decisões operacionais.
- Sistema de pontuação e classificação.
- Painel de desempenho do analista.
- Relatórios detalhados de investigação.
- Histórico de relatórios no menu principal.
- Feedback automatizado do CYBER.
- Melhorias na interface e na persistência de dados.

## 🔮 Próximas versões

### V0.8.0 — Artificial Intelligence Update

- Integração com inteligência artificial.
- Feedback contextualizado.
- Assistente virtual mais dinâmico.
- Aprimoramento da experiência de investigação.

### V0.9.0 — Experience Update

- Efeitos sonoros.
- Trilha sonora.
- Melhorias visuais.
- Animações e otimização.

### V1.0.0 — Official Release

- Revisão geral.
- Testes completos.
- Correção de bugs.
- Publicação oficial do jogo.

## ⚠️ Aviso

Todos os dados e incidentes apresentados são fictícios
e destinados exclusivamente a fins educacionais.

Atualmente, o assistente CYBER utiliza regras
programadas para gerar seus diálogos e feedback.
A integração com inteligência artificial generativa
está prevista para uma atualização futura.

Projeto autoral em desenvolvimento.

## 👨‍💻 Desenvolvedor

**João Pedro Tragino**

GitHub: https://github.com/jptragino-dev
