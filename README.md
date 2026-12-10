
# 🎮 Cyber Defense AI

[![CI](https://github.com/jptragino-dev/cyber-defense-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/jptragino-dev/cyber-defense-ai/actions/workflows/ci.yml)

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/Python-Backend-yellow)
![Flask](https://img.shields.io/badge/Flask-REST_API-black)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-orange)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57)
![Phaser](https://img.shields.io/badge/Phaser-Game_Engine-purple)
![Gemini](https://img.shields.io/badge/Gemini-Optional_AI-4285F4)
![Audio](https://img.shields.io/badge/Web_Audio_API-Sound_Engine-00BCD4)
![Hosting](https://img.shields.io/badge/PythonAnywhere-Hosting-1D9FD7)
![Status](https://img.shields.io/badge/status-Official_Release-green)

> Cybersecurity, Data Analysis, Artificial Intelligence & Gamification.

---

## 🌐 Jogue online

**Acesse o Cyber Defense AI diretamente pelo navegador:**

### [▶ JOGAR CYBER DEFENSE AI](https://cyberdefenseai.pythonanywhere.com/)

- Gratuito.
- Sem necessidade de instalação.
- Sem necessidade de cadastro.
- Progresso individual vinculado ao navegador.
- Recomendado para computadores com teclado.
- Conexão com a internet necessária.

A aplicação utiliza hospedagem gratuita no PythonAnywhere,
estando sujeita aos limites de disponibilidade e desempenho
da plataforma.

---

## 📌 Sobre o projeto

Cyber Defense AI é um jogo autoral de RPG 2D em Pixel Art,
voltado à segurança cibernética, investigação digital,
análise de dados e inteligência artificial.

O jogador assume o papel de um analista de segurança
em uma central SOC (Security Operations Center),
investigando incidentes, coletando evidências,
formulando hipóteses e tomando decisões operacionais
em ambientes simulados.

O projeto combina desenvolvimento Full Stack,
segurança da informação, inteligência artificial,
análise de dados e gamificação para proporcionar
uma experiência educacional interativa.

Seu objetivo é apresentar conceitos de segurança
cibernética por meio de investigações simuladas
e avaliações de desempenho.

---

## 🚀 V1.0.0 — Official Release

A versão 1.0.0 representa a conclusão do ciclo inicial
de desenvolvimento do Cyber Defense AI.

Esta atualização consolida as funcionalidades
implementadas nas versões anteriores e introduz
melhorias de segurança, estabilidade, persistência
e preparação para hospedagem pública.

### Principais destaques

- Campanha completa com cinco investigações.
- Hospedagem pública no PythonAnywhere.
- Sessões individuais de jogadores.
- Persistência do progresso no SQLite.
- Isolamento dos dados entre jogadores.
- Integração opcional com Google Gemini.
- Sistema independente de feedback local.
- Controle de consumo da API de inteligência artificial.
- Rate Limiting no ambiente público.
- Validação das requisições.
- Proteção das credenciais.
- Comunicação HTTPS na hospedagem.
- Revisão do motor de áudio.
- Melhorias de estabilidade do front-end.
- Otimização da interface.
- Revisão das dependências.
- Documentação técnica consolidada.

---

## 🎯 Funcionalidades

### Gameplay

- Menu principal interativo.
- Movimentação em perspectiva top-down.
- Sistema de colisões.
- Dois ambientes exploráveis.
- Interação com o assistente CYBER.
- Cinco missões de segurança cibernética.
- Sistema de experiência e níveis.
- Desbloqueio progressivo de missões.
- Continuidade da campanha.
- Reinício individual do progresso.

### Investigação digital

- Inventário de evidências.
- Coleta obrigatória de seis evidências por missão.
- Análise de registros de segurança.
- Formulação de hipóteses.
- Correlação de evidências.
- Tomada de decisões operacionais.
- Avaliação de desempenho.
- Pontuação de 0 a 100.
- Classificações S, A, B, C e D.

### Relatórios e análise de dados

- Relatórios individuais de investigação.
- Histórico operacional.
- Média geral de desempenho.
- Melhor pontuação registrada.
- Análise das evidências selecionadas.
- Avaliação do diagnóstico.
- Avaliação da resposta operacional.
- Recomendações educacionais.
- Identificação da origem do feedback.
- Persistência dos resultados no banco de dados.

### Experiência audiovisual

- Cenários em Pixel Art.
- Interface inspirada em ambientes SOC.
- Ambientação cyberpunk.
- Iluminação neon.
- Animações de interface.
- Partículas digitais.
- Trilha sonora procedural.
- Efeitos sonoros interativos.
- Controle de volume.
- Preferências de áudio persistentes.

---

## 🛡️ Missões

A campanha apresenta cinco incidentes fictícios
de segurança cibernética.

| Operação | Incidente | Dificuldade | Risco |
|---|---|---|---|
| #0042 | Invasão de conta | Fácil | Alto |
| #0043 | Ataque de phishing | Fácil | Alto |
| #0044 | Detecção de malware | Média | Alto |
| #0045 | Vazamento de dados | Difícil | Crítico |
| #0046 | Ataque de ransomware | Difícil | Crítico |

Cada missão apresenta registros, evidências,
hipóteses e alternativas de resposta operacional.

Todos os incidentes são simulados e possuem
finalidade exclusivamente educacional.

---

## 🔎 Sistema de investigação

O jogador precisa completar quatro etapas
para concluir uma investigação:

1. Coletar as seis evidências disponíveis.
2. Selecionar uma hipótese para o incidente.
3. Correlacionar três evidências relevantes.
4. Escolher uma resposta operacional.

### Critérios de avaliação

| Critério | Pontuação máxima |
|---|---:|
| Coleta de evidências | 20 |
| Diagnóstico do incidente | 30 |
| Correlação de evidências | 20 |
| Resposta operacional | 30 |
| **Total** | **100** |

A pontuação é calculada pelo back-end
com base nas regras internas do jogo.

Ao concluir uma investigação, o jogador recebe
um relatório detalhado contendo seu desempenho,
classificação e feedback educacional.

---

## 🏆 Classificações

| Rank | Pontuação | Desempenho |
|---|---|---|
| S | 90 – 100 | Excepcional |
| A | 80 – 89 | Avançado |
| B | 70 – 79 | Bom |
| C | 60 – 69 | Regular |
| D | 0 – 59 | Necessita aprimoramento |

### Sistema de experiência

O jogador recebe XP de acordo com a resposta
operacional escolhida em cada investigação.

| Missão | XP máximo |
|---|---:|
| Invasão de conta | 30 |
| Ataque de phishing | 50 |
| Detecção de malware | 75 |
| Vazamento de dados | 100 |
| Ataque de ransomware | 150 |
| **Total da campanha** | **405 XP** |

A progressão de níveis é calculada
a partir da experiência acumulada.

---

## 🤖 CYBER AI Engine

Introduzido na versão 0.8.0, o CYBER AI Engine
é o sistema responsável pelo feedback educacional
das investigações.

O projeto possui integração opcional com
a inteligência artificial generativa do Google Gemini.

Quando habilitada, a integração utiliza os resultados
da investigação para gerar uma análise contextualizada.

### Recursos

- Análise do diagnóstico apresentado.
- Avaliação das evidências selecionadas.
- Análise da resposta operacional.
- Identificação de acertos e erros.
- Recomendações defensivas.
- Feedback educacional personalizado.
- Armazenamento dos resultados no SQLite.
- Identificação da origem do feedback.

### Tecnologias da integração

| Recurso | Tecnologia |
|---|---|
| Provedor | Google Gemini |
| Modelo integrado | Gemini 3.5 Flash-Lite |
| Identificador | gemini-3.5-flash-lite |
| SDK | Google GenAI |
| Comunicação | Back-end Python |
| Configuração | Python-dotenv |
| Contingência | Motor de feedback local |

### Independência das regras do jogo

A inteligência artificial não possui controle
sobre a pontuação, o XP ou a classificação.

Esses valores são calculados exclusivamente
pelas regras implementadas no back-end.

A IA atua como uma ferramenta complementar
de orientação educacional.

Os diálogos convencionais do NPC continuam
utilizando regras programadas.

### Disponibilidade da IA

A integração com o Gemini foi validada
tanto no ambiente local quanto na hospedagem.

Sua utilização depende da configuração
do administrador, da disponibilidade do provedor,
das cotas e dos termos de uso aplicáveis.

A configuração recomendada para a demonstração
pública é utilizar o feedback local enquanto
os requisitos de elegibilidade para uso público
da API não estiverem atendidos.

O jogo permanece funcional sem a API externa.

---

## 🔄 Sistema de contingência — Fallback

O Cyber Defense AI possui um sistema independente
de feedback local.

O fallback é utilizado automaticamente quando:

- A inteligência artificial está desativada.
- A chave da API não está configurada.
- O limite de consumo é atingido.
- O serviço externo está indisponível.
- Ocorrem falhas de comunicação.
- A API não retorna uma resposta utilizável.

A interface informa ao jogador se o feedback
foi produzido pelo Gemini ou pelo motor local.

Essa arquitetura permite continuar as investigações
sem depender permanentemente de serviços externos.

---

## 🎵 Sistema de áudio

Introduzido na versão 0.9.0, o motor de áudio
foi desenvolvido utilizando JavaScript
e a Web Audio API.

Os efeitos sonoros e a trilha sonora
são sintetizados diretamente pelo navegador,
sem arquivos de áudio externos.

### Trilha sonora

| Característica | Configuração |
|---|---|
| Estilo | Cyberpunk / Eletrônico |
| Ritmo | 96 BPM |
| Melodia | Sequência procedural |
| Baixo | Sintetizador digital |
| Ambientação | Futurista |
| Reprodução | Loop contínuo |
| Tecnologia | Web Audio API |

### Efeitos sonoros

| Interação | Efeito |
|---|---|
| Botões e menus | Clique eletrônico |
| Coleta de evidências | Confirmação digital |
| Abertura do terminal | Inicialização eletrônica |
| Abertura do inventário | Notificação sonora |
| Interação com CYBER | Comunicação robótica |
| Mudança de ambiente | Transição sonora |
| Investigação com 70 pontos ou mais | Sucesso |
| Investigação abaixo de 70 pontos | Alerta |
| Falha em operações | Erro sonoro |

### Configurações

- Controle de volume entre 0% e 100%.
- Silenciamento e reativação.
- Preferências armazenadas no localStorage.
- Painel de controle integrado.
- Inicialização após interação do jogador.
- Pausa automática em abas inativas.
- Gerenciamento dos temporizadores musicais.
- Limitação de vozes simultâneas.
- Liberação dos recursos sonoros após reprodução.

---

## ✨ Experiência visual

A ambientação combina Pixel Art,
elementos futuristas e interfaces inspiradas
em centros de operações de segurança.

### Recursos gráficos

- Contornos neon animados.
- Efeitos de escaneamento digital.
- Animações de abertura das interfaces.
- Iluminação pulsante do CYBER.
- Barras de progresso animadas.
- Destaque das opções selecionadas.
- Partículas digitais na coleta de evidências.
- Textos flutuantes de confirmação.
- Ondas de energia nas transições.
- Remoção automática dos efeitos temporários.
- Suporte à preferência de movimento reduzido.

Os recursos visuais são implementados
com CSS3, JavaScript e Phaser.js.

---

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| Python | Desenvolvimento back-end |
| Flask | Aplicação web e REST API |
| SQLite | Banco de dados relacional |
| SQL | Consultas e persistência |
| JavaScript | Lógica e interatividade |
| Phaser.js | Motor gráfico 2D |
| HTML5 | Estrutura da interface |
| CSS3 | Estilização e animações |
| Google Gemini | Inteligência artificial opcional |
| Google GenAI SDK | Integração com a API |
| Python-dotenv | Variáveis de ambiente |
| Web Audio API | Síntese sonora |
| LocalStorage | Preferências de áudio |
| DBeaver | Consulta e análise do banco |
| WSGI | Interface da aplicação em produção |
| Werkzeug | Componentes de segurança e proxy |
| PythonAnywhere | Hospedagem da aplicação |
| Git | Controle de versão |
| GitHub | Repositório de código |

---

## 🏗️ Arquitetura do sistema

O projeto utiliza uma arquitetura web integrada,
separando a interface, o processamento das regras,
o sistema de áudio, o armazenamento de dados
e a geração de feedback.

```mermaid
flowchart TD
    A[Jogador] --> B[Interface Web]
    B --> C[JavaScript e Phaser.js]
    B --> M[Motor de Audio]

    M --> N[Web Audio API]
    M --> O[LocalStorage]

    C --> P[Animacoes e efeitos visuais]
    C --> D[REST API - Flask]

    D --> S[Seguranca e sessoes]
    S --> E[Motor de Investigacao]

    E --> F[(SQLite)]
    E --> G[CYBER AI Engine]

    G --> Q{IA habilitada e disponivel?}

    Q -->|Sim| H[Google Gemini API]
    Q -->|Nao| K[Feedback local]

    H --> I{Resposta valida?}

    I -->|Sim| J[Feedback inteligente]
    I -->|Nao| K

    J --> L[Relatorio de investigacao]
    K --> L

    L --> F
    L --> B
```

### Front-end

Responsável pela apresentação do jogo,
movimentação, interações, efeitos visuais,
menus, relatórios e reprodução sonora.

### Back-end

Responsável pelas regras de negócio,
validação das investigações, cálculo de pontuação,
gerenciamento das sessões, persistência dos dados
e integração opcional com inteligência artificial.

### Banco de dados

Responsável pelo armazenamento individual
do progresso e dos resultados das investigações.

---

## 🔌 REST API

O back-end disponibiliza endpoints para comunicação
entre a interface e as regras do jogo.

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/status | Status do jogador |
| GET | /api/missions | Listagem das missões |
| GET | /api/missions/{id} | Detalhes da missão |
| POST | /api/missions/{id}/select | Selecionar missão |
| GET | /api/evidence | Inventário de evidências |
| POST | /api/evidence/collect | Coletar evidência |
| GET | /api/investigation | Dados da investigação |
| POST | /api/investigation/submit | Concluir investigação |
| POST | /api/decision | Registrar decisão |
| GET | /api/reports | Histórico de relatórios |
| GET | /api/reports/current | Relatório atual |
| GET | /api/reports/{id} | Relatório de uma missão |
| GET | /api/history | Histórico de decisões |
| POST | /api/new-game | Reiniciar campanha |
| POST | /api/reset | Reiniciar investigação |

As operações utilizam sessões individuais
e validação no servidor.

---

## 🗄️ Banco de dados

O SQLite é utilizado para armazenar:

- Identificação interna do jogador.
- Progresso da campanha.
- Experiência acumulada.
- Missões concluídas.
- Histórico de decisões.
- Evidências coletadas.
- Relatórios de investigação.
- Pontuações e classificações.
- Feedback educacional.
- Origem do feedback.
- Modelo de IA utilizado.
- Contadores de utilização da IA.

### Principais tabelas

| Tabela | Finalidade |
|---|---|
| progress | Compatibilidade com progresso legado |
| players | Identificação dos jogadores |
| mission_progress | Progresso individual das missões |
| decision_history | Histórico de decisões |
| evidence_inventory | Evidências coletadas |
| investigation_reports | Relatórios de investigação |
| ai_usage | Controle de consumo da IA |

### Modos de operação

| Ambiente | Journal Mode |
|---|---|
| Desenvolvimento local | WAL |
| Hospedagem pública | DELETE |

O modo DELETE é utilizado na hospedagem
para compatibilidade com o ambiente de armazenamento.

O banco também pode ser consultado utilizando
ferramentas como DBeaver.

---

## 👥 Sessões individuais

A versão 1.0.0 utiliza sessões individuais
para separar o progresso dos jogadores.

Cada navegador recebe uma identificação
de sessão protegida pela chave secreta da aplicação.

Os dados de uma investigação são associados
ao respectivo jogador no banco de dados.

### Características

- Não exige cadastro ou senha do jogador.
- Progresso individual persistente.
- Separação dos relatórios.
- Separação das evidências.
- Reinício independente da campanha.
- Cookies de sessão assinados pelo Flask.

O progresso fica vinculado ao navegador utilizado.

Limpar os cookies, utilizar outro navegador
ou deixar a sessão expirar pode impedir
a recuperação do progresso anterior.

Não há sincronização de progresso entre dispositivos.

---

## 🔐 Segurança

A aplicação implementa mecanismos de proteção
adequados ao escopo inicial do projeto.

### Proteções implementadas

- Credenciais armazenadas em variáveis de ambiente.
- Chave secreta para assinatura das sessões.
- Cookies HttpOnly.
- Cookies Secure em produção.
- Política SameSite=Lax.
- Validação de origem das requisições.
- Proteção contra operações originadas em outros sites.
- Consultas SQL parametrizadas.
- Validação das evidências e decisões.
- Isolamento lógico dos dados por jogador.
- Limite de tamanho dos dados recebidos.
- Rate Limiting no ambiente público.
- Controle de consumo da inteligência artificial.
- Tratamento de falhas da API externa.
- Cabeçalhos de segurança HTTP.
- Comunicação HTTPS na hospedagem.
- Exclusão das credenciais do versionamento.

### Limites da API

| Proteção | Limite configurado |
|---|---:|
| Requisições por jogador | 120/minuto |
| Requisições por IP | 240/minuto |
| Operações POST por jogador | 60/minuto |
| Novas sessões por IP | 12/10 minutos |
| Novas sessões globais | 120/10 minutos |
| Requisições globais | 1.200/minuto |
| Chamadas ao Gemini por jogador | 5/dia |
| Chamadas globais ao Gemini | 20/dia |
| Corpo da requisição | 16 KiB |

Os limites diários da IA podem ser configurados
por variáveis de ambiente.

Os contadores de utilização da IA são armazenados
no SQLite.

Os contadores de Rate Limiting são mantidos
em memória por processo e reiniciados
quando a aplicação é reiniciada.

As proteções implementadas não substituem
uma auditoria profissional de segurança.

---

## ☁️ Hospedagem

A aplicação foi implantada no PythonAnywhere,
utilizando seu plano gratuito.

### Ambiente

| Recurso | Configuração |
|---|---|
| Plataforma | PythonAnywhere |
| Python em produção | 3.13.1 |
| Framework | Flask |
| Banco de dados | SQLite |
| Interface do servidor | WSGI |
| Comunicação pública | HTTPS |
| Controle de versão | Git |
| Repositório | GitHub |

### Endereço público

https://cyberdefenseai.pythonanywhere.com/

A hospedagem gratuita possui limitações
de processamento, armazenamento e disponibilidade.

A aplicação exige renovação periódica
conforme as condições do plano gratuito.

---

## 📂 Estrutura do projeto

```text
CYBER-DEFENSE-AI/
├── static/
│   ├── assets/
│   │   ├── environment/
│   │   │   ├── soc_room.png
│   │   │   └── server_room.png
│   │   └── player/
│   │       └── cyber_player.png
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── audio.js
│       └── game.js
├── templates/
│   └── index.html
├── tests/
│   ├── conftest.py
│   └── test_app.py
├── .github/workflows/
│   └── ci.yml
├── app.py          # API, regras de negócio, sessões e segurança
├── game_data.py    # conteúdo do jogo: missões, investigações e evidências
├── requirements.txt
├── .gitignore
└── README.md
```

Os arquivos abaixo são gerados ou configurados
no ambiente de execução:

```text
.env
game.db
.venv/
__pycache__/
```

Esses arquivos não devem ser publicados no GitHub.

---

## 🎮 Controles

| Tecla ou controle | Ação |
|---|---|
| WASD ou setas | Movimentação |
| E | Interagir e coletar |
| I | Abrir inventário |
| ESC | Fechar interface |
| Botão ÁUDIO | Configurações sonoras |
| Controle de volume | Ajustar intensidade |
| Silenciar áudio | Desativar ou reativar sons |

O jogo foi desenvolvido prioritariamente
para utilização com teclado.

---

## 💻 Como executar localmente

### Pré-requisitos

- Python instalado.
- Git instalado.
- Navegador atualizado.
- Conexão com a internet para carregar o Phaser.

Recomenda-se Python 3.13,
versão utilizada no ambiente de produção.

### 1. Clonar o repositório

```bash
git clone https://github.com/jptragino-dev/cyber-defense-ai.git
cd cyber-defense-ai
```

### 2. Criar o ambiente virtual

```bash
python -m venv .venv
```

### 3. Ativar o ambiente virtual

Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Linux ou macOS:

```bash
source .venv/bin/activate
```

### 4. Instalar as dependências

```bash
python -m pip install -r requirements.txt
```

### Dependências principais

```text
Flask==3.1.3
google-genai==3.6.1
python-dotenv==1.2.4
```

### 5. Configurar as variáveis de ambiente

Gere uma chave secreta:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Crie um arquivo `.env` na raiz do projeto:

```env
SECRET_KEY=SUA_CHAVE_SECRETA_ALEATORIA
CYBER_PUBLIC=0
CYBER_AI_ENABLED=0
CYBER_AI_DAILY_GLOBAL=20
CYBER_AI_DAILY_PLAYER=5
```

Substitua o valor de SECRET_KEY pela chave
aleatória gerada anteriormente.

Uma chave secreta persistente permite manter
as sessões entre reinicializações da aplicação.

### 6. Configurar a IA — Opcional

Para utilizar a integração com Gemini em um ambiente
privado e elegível, obtenha uma chave no Google AI Studio:

https://aistudio.google.com/

Configure as seguintes variáveis no `.env`:

```env
CYBER_AI_ENABLED=1
GEMINI_API_KEY=SUA_CHAVE_DE_API
```

Nunca compartilhe ou publique suas credenciais.

Consulte os termos de uso, requisitos de elegibilidade,
limites e condições de cobrança do provedor
antes de habilitar a integração.

Sem a IA habilitada, o jogo utiliza
automaticamente o feedback local.

### 7. Executar a aplicação

```bash
python app.py
```

### 8. Acessar o jogo

Abra o navegador no endereço:

http://127.0.0.1:5000/

O banco SQLite será inicializado automaticamente.

### 9. Ativar o áudio

O áudio é iniciado após uma interação
com a página, respeitando as políticas
de reprodução automática dos navegadores.

---

## ⚡ Otimização e estabilidade

Durante o desenvolvimento, foram implementadas
melhorias para reduzir processamento desnecessário
e aprimorar a experiência do jogador.

### Front-end

- Separação da lógica do jogo e do motor de áudio.
- Gerenciamento de requisições assíncronas.
- Tratamento de falhas de comunicação.
- Controle de operações simultâneas na interface.
- Atualização dos identificadores de cache.
- Remoção de efeitos gráficos temporários.
- Melhorias nas transições entre interfaces.

### Back-end

- Consultas SQL parametrizadas.
- Transações para operações críticas.
- Controle de consumo da API externa.
- Liberação do banco antes de chamadas ao Gemini.
- Tratamento de exceções.
- Fallback em caso de falha da IA.
- Limitação de requisições no ambiente público.

### Motor de áudio

- Prevenção de temporizadores duplicados.
- Limitação das vozes simultâneas.
- Pausa automática em abas inativas.
- Gerenciamento dos osciladores.
- Liberação de recursos após reprodução.
- Persistência das preferências.

Não foram estabelecidas métricas formais
de capacidade para grandes volumes de acessos.

---

## 🧪 Testes realizados

Durante o desenvolvimento e a implantação
da versão candidata, foram realizados testes
funcionais e verificações de segurança.

| Teste | Resultado |
|---|---|
| Movimentação e interação | Validado |
| Colisões e ambientes | Validado |
| Coleta de evidências | Validado |
| Sistema de investigação | Validado |
| Cálculo de pontuação | Validado |
| Geração de relatórios | Validado |
| Persistência do progresso | Validado |
| Comunicação com Gemini | Validado |
| Feedback inteligente | Validado |
| Fallback local | Validado |
| Motor de áudio | Validado |
| Controle de volume | Validado |
| Efeitos visuais | Validado |
| Cookies de sessão | Validado em teste local |
| Bloqueio de origem externa | Validado em teste local |
| Rate Limiting | Validado em teste local |
| Limites de consumo da IA | Validado em teste local |
| Hospedagem pública | Validado na RC1 |
| Gemini na hospedagem | Validado na RC1 |
| Campanha completa online | Validado na RC1 |
| Isolamento entre jogadores | Validado na RC1 |
| Persistência após atualização | Validado na RC1 |
| Identificação da V1.0.0 | Validado localmente |

Os resultados representam testes funcionais
realizados durante o desenvolvimento.

### Testes automatizados

O projeto também conta com testes automatizados em `pytest`,
executados a cada push pelo GitHub Actions. Eles cobrem
o status inicial, o bloqueio de missões, a coleta de evidências,
as validações da investigação, o fluxo completo da primeira missão
e a consistência dos dados das missões.

```bash
pip install -r requirements.txt pytest
pytest
```

Testes extensivos de carga, auditorias independentes
e compatibilidade com todos os dispositivos
não fazem parte da validação atual.

---

## 📋 Roadmap

### Desenvolvimento inicial

- [x] Estrutura inicial do projeto
- [x] Movimentação e colisões
- [x] Cenários em Pixel Art
- [x] Banco de dados
- [x] Sistema de missões
- [x] NPC e diálogos
- [x] Sistema de progressão
- [x] Expansão dos ambientes

### Investigation Update

- [x] Inventário de evidências
- [x] Formulação de hipóteses
- [x] Correlação de evidências
- [x] Pontuação e classificação
- [x] Relatórios de desempenho

### Artificial Intelligence Update

- [x] Integração com Gemini
- [x] Feedback inteligente
- [x] Motor de feedback local
- [x] Identificação da origem do feedback
- [x] Testes de integração

### Experience Update

- [x] Motor de áudio
- [x] Trilha sonora procedural
- [x] Efeitos sonoros
- [x] Controle de volume
- [x] Preferências persistentes
- [x] Animações e partículas
- [x] Otimização audiovisual

### Official Release

- [x] Revisão do back-end
- [x] Revisão do front-end
- [x] Sessões individuais
- [x] Persistência por jogador
- [x] Rate Limiting
- [x] Limites de utilização da IA
- [x] Hospedagem pública da versão candidata
- [x] Testes das cinco missões
- [x] Validação do Gemini online
- [x] Validação do fallback local
- [x] Atualização do código para V1.0.0
- [x] Documentação técnica da V1.0.0

---

## 📜 Histórico de versões

| Versão | Atualização |
|---|---|
| V0.7.0 | Investigation Update |
| V0.8.0 | Artificial Intelligence Update |
| V0.9.0 | Experience Update |
| V1.0.0-RC.1 | Security and Hosting Update |
| V1.0.0 | Official Release |

### V0.7.0 — Investigation Update

- Sistema de investigação.
- Coleta e correlação de evidências.
- Formulação de hipóteses.
- Pontuação e classificação.
- Relatórios de investigação.

### V0.8.0 — Artificial Intelligence Update

- Integração com Google Gemini.
- Feedback inteligente contextualizado.
- Motor de contingência local.
- Gerenciamento de credenciais.

### V0.9.0 — Experience Update

- Desenvolvimento do motor de áudio.
- Trilha sonora cyberpunk procedural.
- Efeitos sonoros originais.
- Controle de volume e silenciamento.
- Preferências persistentes.
- Animações de interface.
- Iluminação neon.
- Partículas digitais.
- Melhorias na experiência audiovisual.

### V1.0.0-RC.1 — Security and Hosting Update

- Implementação de sessões individuais.
- Isolamento do progresso dos jogadores.
- Revisão das proteções da API.
- Controle de requisições.
- Limites de consumo do Gemini.
- Implantação no PythonAnywhere.
- Configuração de HTTPS.
- Validação funcional da campanha online.

### V1.0.0 — Official Release

- Consolidação das funcionalidades.
- Revisão de estabilidade.
- Atualização das dependências.
- Documentação técnica.
- Identificação definitiva da versão.
- Preparação do lançamento público.

---

## 🔮 Possíveis evoluções futuras

- Novos incidentes de segurança cibernética.
- Expansão dos ambientes exploráveis.
- Melhorias de acessibilidade.
- Suporte a controles por toque.
- Novas modalidades de investigação.
- Aprimoramento dos relatórios.
- Testes automatizados de regressão.
- Monitoramento de desempenho.
- Avaliação de alternativas de inteligência artificial.
- Evolução da arquitetura para maior escalabilidade.

Essas possibilidades representam ideias
para futuras versões, sem compromisso
com datas específicas de implementação.

---

## ⚠️ Aviso educacional

Todos os dados, registros, personagens
e incidentes apresentados no Cyber Defense AI
são fictícios.

O projeto possui finalidade educacional
e não realiza ataques contra sistemas reais.

O feedback gerado por inteligência artificial
pode apresentar imprecisões e não substitui
uma análise profissional de segurança cibernética.

A pontuação, a classificação e o XP
são calculados pelas regras internas do jogo.

A utilização do Google Gemini está sujeita
aos limites, condições e termos do provedor.

Os efeitos sonoros e a trilha sonora
são sintetizados pelo motor de áudio
desenvolvido para o projeto.

---

## 👨‍💻 Desenvolvedor

**João Pedro Tragino**

Desenvolvimento Full Stack, Python, SQL,
JavaScript, automação e inteligência artificial.

GitHub:

https://github.com/jptragino-dev

Repositório:

https://github.com/jptragino-dev/cyber-defense-ai

Projeto online:

https://cyberdefenseai.pythonanywhere.com/

---

**CYBER DEFENSE AI — V1.0.0**

**Official Release | 2026**

Cybersecurity • Data Analysis • Artificial Intelligence • Gamification

Desenvolvido por João Pedro Tragino.
