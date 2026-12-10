"""Conteúdo do jogo: missões, investigações e tipos de evidência.

Separado do app.py para manter a lógica da aplicação apenas com regras e rotas.
"""

# ======================================================
# MISSOES
# ======================================================

def create_mission(
    id, code, title, difficulty, risk,
    description, metric_label, metric_value,
    interval, logs, hint, choices
):
    return {
        "id": id,
        "code": code,
        "title": title,
        "difficulty": difficulty,
        "risk": risk,
        "description": description,
        "metric_label": metric_label,
        "metric_value": metric_value,
        "interval": interval,
        "logs": logs,
        "hint": hint,
        "choices": {
            key: {
                "label": label,
                "message": message,
                "xp": xp
            }
            for key, label, message, xp in choices
        }
    }


MISSIONS = {
    1: create_mission(
        1, "0042", "Invasão de conta", "Fácil", "ALTO",
        "Foram detectadas 47 tentativas de login em dois minutos, seguidas de um acesso bem-sucedido a um recurso sensível.",
        "TENTATIVAS DE LOGIN", "47", "2 MIN",
        [
            ["14:32:01 | 192.0.2.45 | LOGIN FALHOU", "failed"],
            ["14:32:04 | 192.0.2.45 | LOGIN FALHOU", "failed"],
            ["14:32:08 | 192.0.2.45 | LOGIN FALHOU", "failed"],
            ["14:33:17 | 192.0.2.45 | LOGIN ACEITO", "success"],
            ["14:33:21 | 192.0.2.45 | ACESSO SENSÍVEL", "warning"]
        ],
        "Existem indícios de credenciais comprometidas.",
        [
            (
                "investigate", "Investigar conta",
                "Você confirmou uma sessão suspeita e preservou evidências.",
                30
            ),
            (
                "block", "Revogar sessão",
                "A sessão suspeita foi revogada no ambiente simulado.",
                20
            ),
            (
                "ignore", "Ignorar alerta",
                "O alerta foi encerrado sem evidências suficientes.",
                0
            )
        ]
    ),

    2: create_mission(
        2, "0043", "Ataque de phishing", "Fácil", "ALTO",
        "Funcionários receberam mensagens suspeitas solicitando a atualização de credenciais por meio de uma página falsa.",
        "E-MAILS SUSPEITOS", "23", "15 MIN",
        [
            ["09:10:02 | E-MAIL EXTERNO RECEBIDO", "warning"],
            ["09:10:15 | REMETENTE NÃO VERIFICADO", "failed"],
            ["09:12:31 | LINK SUSPEITO DETECTADO", "failed"],
            ["09:15:08 | 3 USUÁRIOS CLICARAM", "warning"],
            ["09:25:00 | ALERTA SOC GERADO", "success"]
        ],
        "Verifique o remetente, os links e os usuários afetados.",
        [
            (
                "investigate", "Analisar e isolar mensagens",
                "Você identificou a campanha de phishing e isolou as mensagens suspeitas.",
                50
            ),
            (
                "block", "Bloquear remetente",
                "O remetente foi bloqueado, mas ainda é necessário avaliar os usuários afetados.",
                25
            ),
            (
                "ignore", "Ignorar mensagens",
                "Os usuários permaneceram expostos à campanha simulada.",
                0
            )
        ]
    ),

    3: create_mission(
        3, "0044", "Detecção de malware", "Média", "ALTO",
        "Uma estação de trabalho apresentou comportamento anormal após a execução de um arquivo desconhecido.",
        "PROCESSOS SUSPEITOS", "12", "8 MIN",
        [
            ["11:20:01 | ARQUIVO DESCONHECIDO", "warning"],
            ["11:21:15 | PROCESSO NÃO AUTORIZADO", "failed"],
            ["11:23:32 | CONEXÃO EXTERNA ANORMAL", "failed"],
            ["11:25:07 | ALERTA DO ENDPOINT", "warning"],
            ["11:28:00 | INCIDENTE REGISTRADO", "success"]
        ],
        "Priorize a contenção da estação e a preservação das evidências.",
        [
            (
                "investigate", "Isolar e investigar estação",
                "A estação foi isolada e as evidências foram preservadas.",
                75
            ),
            (
                "block", "Bloquear processo",
                "O processo foi interrompido, mas a investigação ficou incompleta.",
                35
            ),
            (
                "ignore", "Ignorar detecção",
                "A ameaça simulada permaneceu ativa.",
                0
            )
        ]
    ),

    4: create_mission(
        4, "0045", "Vazamento de dados", "Difícil", "CRÍTICO",
        "O monitoramento identificou uma transferência incomum de arquivos confidenciais para um destino externo.",
        "VOLUME TRANSFERIDO", "850 MB", "10 MIN",
        [
            ["16:00:01 | ACESSO A DADOS CONFIDENCIAIS", "warning"],
            ["16:02:15 | TRANSFERÊNCIA ANORMAL", "failed"],
            ["16:04:32 | DESTINO NÃO RECONHECIDO", "failed"],
            ["16:07:07 | LIMITE DE TRÁFEGO EXCEDIDO", "warning"],
            ["16:10:00 | ALERTA DE VAZAMENTO", "failed"]
        ],
        "Correlacione os registros de acesso com as transferências de dados.",
        [
            (
                "investigate", "Conter e investigar vazamento",
                "Você conteve a transferência e preservou os registros do incidente.",
                100
            ),
            (
                "block", "Bloquear transferência",
                "A transferência foi interrompida, mas o alcance do incidente não foi avaliado.",
                50
            ),
            (
                "ignore", "Ignorar transferência",
                "O vazamento simulado não foi contido.",
                0
            )
        ]
    ),

    5: create_mission(
        5, "0046", "Ataque de ransomware", "Difícil", "CRÍTICO",
        "Diversas estações apresentaram alterações não autorizadas em arquivos e sinais de criptografia maliciosa.",
        "ESTAÇÕES AFETADAS", "18", "5 MIN",
        [
            ["18:40:01 | ALTERAÇÃO MASSIVA DE ARQUIVOS", "failed"],
            ["18:41:15 | ATIVIDADE DE CRIPTOGRAFIA", "failed"],
            ["18:42:32 | ESTAÇÕES AFETADAS", "warning"],
            ["18:43:07 | SERVIÇOS INDISPONÍVEIS", "failed"],
            ["18:45:00 | INCIDENTE CRÍTICO", "failed"]
        ],
        "Isole os sistemas afetados, preserve evidências e avalie backups seguros.",
        [
            (
                "investigate", "Ativar resposta a incidentes",
                "Você iniciou a contenção, preservou evidências e planejou a recuperação.",
                150
            ),
            (
                "block", "Isolar sistemas afetados",
                "Os sistemas foram isolados, mas a recuperação ainda precisa ser planejada.",
                75
            ),
            (
                "ignore", "Ignorar incidente",
                "O ransomware simulado continuou comprometendo a operação.",
                0
            )
        ]
    )
}

# ======================================================
# SISTEMA DE INVESTIGACAO
# ======================================================

INVESTIGATIONS = {
    1: {
        "question": "Qual hipótese melhor explica os registros de autenticação?",
        "options": {
            "a": "Falha temporária de conexão",
            "b": "Possível comprometimento de credenciais",
            "c": "Atualização programada do sistema"
        },
        "correct": "b",
        "key_evidence": ["logs", "ip", "file"],
        "explanation": (
            "As falhas consecutivas, seguidas de autenticação "
            "bem-sucedida e acesso sensível, indicam possível "
            "comprometimento de credenciais."
        )
    },

    2: {
        "question": "Qual ameaça está associada às mensagens recebidas?",
        "options": {
            "a": "Campanha de phishing",
            "b": "Falha no servidor de e-mails",
            "c": "Manutenção da rede interna"
        },
        "correct": "a",
        "key_evidence": ["email", "credentials", "ip"],
        "explanation": (
            "O remetente não verificado, o link suspeito e "
            "os cliques registrados indicam uma campanha de phishing."
        )
    },

    3: {
        "question": "Qual hipótese explica o comportamento da estação?",
        "options": {
            "a": "Atualização legítima de software",
            "b": "Falha física do monitor",
            "c": "Possível infecção por malware"
        },
        "correct": "c",
        "key_evidence": ["logs", "email", "credentials"],
        "explanation": (
            "A execução de arquivo desconhecido, o processo "
            "não autorizado e a conexão externa anormal "
            "indicam possível infecção por malware."
        )
    },

    4: {
        "question": "Qual incidente os registros indicam?",
        "options": {
            "a": "Backup autorizado",
            "b": "Possível exfiltração de dados",
            "c": "Falha de autenticação local"
        },
        "correct": "b",
        "key_evidence": ["logs", "email", "credentials"],
        "explanation": (
            "O acesso a dados confidenciais, a transferência "
            "anormal e o destino desconhecido indicam "
            "possível exfiltração de dados."
        )
    },

    5: {
        "question": "Qual ameaça explica a criptografia dos arquivos?",
        "options": {
            "a": "Ataque de ransomware",
            "b": "Compactação autorizada de arquivos",
            "c": "Falha de conexão com a internet"
        },
        "correct": "a",
        "key_evidence": ["logs", "email", "credentials"],
        "explanation": (
            "A alteração massiva de arquivos, a atividade "
            "de criptografia e as estações afetadas "
            "indicam um incidente de ransomware."
        )
    }
}

# ======================================================
# EVIDENCIAS
# ======================================================

EVIDENCE_TYPES = [
    ("logs", "Registro de segurança 01", "soc", 0),
    ("email", "Registro de segurança 02", "soc", 1),
    ("credentials", "Registro de segurança 03", "soc", 2),
    ("ip", "Registro de segurança 04", "server", 3),
    ("file", "Registro de segurança 05", "server", 4),
    ("network", "Relatório do incidente", "server", None)
]
