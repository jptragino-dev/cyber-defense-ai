
# ======================================================
# CYBER DEFENSE AI
# V1.0.0-RC.1 - HOSTING AND SECURITY UPDATE
# ======================================================

from flask import Flask, jsonify, render_template, request, session, g
from pathlib import Path
from contextlib import contextmanager
from datetime import timedelta
from urllib.parse import urlsplit
from uuid import uuid4
from dotenv import load_dotenv
from google import genai
from google.genai import types
from threading import Lock
from time import monotonic
from math import ceil

import sqlite3
import os
import json
import secrets
import re

load_dotenv(Path(__file__).with_name(".env"))

app = Flask(__name__)
app.json.ensure_ascii = False

# ======================================================
# CONFIGURACOES
# ======================================================

VERSION = "1.0.0-rc.1"

PUBLIC_MODE = os.getenv("CYBER_PUBLIC", "0") == "1"

LEGACY_LOCAL = (
    not PUBLIC_MODE
    and os.getenv("CYBER_LEGACY_LOCAL", "0") == "1"
)

secret = os.getenv("SECRET_KEY", "").strip()

if PUBLIC_MODE and (
    len(secret) < 32
    or secret == "dev-only-change-before-deployment"
):
    raise RuntimeError(
        "Configure SECRET_KEY com uma chave aleatoria segura."
    )

app.secret_key = secret or secrets.token_hex(32)

app.config.update(
    SESSION_COOKIE_NAME="cyber_session",
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=PUBLIC_MODE,
    PERMANENT_SESSION_LIFETIME=timedelta(days=30),
    SESSION_REFRESH_EACH_REQUEST=False,
    MAX_CONTENT_LENGTH=16384
)

DB = Path(
    os.getenv("CYBER_DB_PATH")
    or Path(__file__).with_name("game.db")
).resolve()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

GEMINI_MODEL = "gemini-3.5-flash-lite"

AI_ENABLED = os.getenv("CYBER_AI_ENABLED", "1") == "1"

AI_DAILY_GLOBAL = max(
    0, int(os.getenv("CYBER_AI_DAILY_GLOBAL", "20"))
)

AI_DAILY_PLAYER = max(
    0, int(os.getenv("CYBER_AI_DAILY_PLAYER", "5"))
)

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
# BANCO DE DADOS
# ======================================================

@contextmanager
def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.row_factory = sqlite3.Row

    try:
        yield db
        db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


def init_db():
    DB.parent.mkdir(parents=True, exist_ok=True)

    with connect() as db:

        # Compatibilidade com a hospedagem.
        # DELETE em producao e WAL no ambiente local.

        db.execute(
            "PRAGMA journal_mode=DELETE"
            if PUBLIC_MODE
            else "PRAGMA journal_mode=WAL"
        )

        db.executescript("""
            CREATE TABLE IF NOT EXISTS progress (
                player TEXT PRIMARY KEY,
                xp INTEGER NOT NULL DEFAULT 0,
                completed INTEGER NOT NULL DEFAULT 0
            );

            INSERT OR IGNORE INTO progress (player)
            VALUES ('local');

            CREATE TABLE IF NOT EXISTS players (
                player TEXT PRIMARY KEY,
                current_mission INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS mission_progress (
                player TEXT NOT NULL,
                mission_id INTEGER NOT NULL,
                completed INTEGER NOT NULL DEFAULT 0,
                xp INTEGER NOT NULL DEFAULT 0,
                choice TEXT,
                PRIMARY KEY (player, mission_id)
            );

            CREATE TABLE IF NOT EXISTS decision_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                player TEXT NOT NULL,
                mission_id INTEGER NOT NULL,
                choice TEXT NOT NULL,
                xp INTEGER NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS evidence_inventory (
                player TEXT NOT NULL,
                mission_id INTEGER NOT NULL,
                evidence_id TEXT NOT NULL,
                collected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (player, mission_id, evidence_id)
            );

            CREATE TABLE IF NOT EXISTS ai_usage (
                day TEXT NOT NULL,
                player TEXT NOT NULL,
                requests INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (day, player)
            );

            CREATE TABLE IF NOT EXISTS investigation_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                player TEXT NOT NULL,
                mission_id INTEGER NOT NULL,
                hypothesis TEXT NOT NULL,
                hypothesis_correct INTEGER NOT NULL,
                selected_evidence TEXT NOT NULL,
                evidence_count INTEGER NOT NULL,
                evidence_score INTEGER NOT NULL,
                correlation_score INTEGER NOT NULL,
                diagnosis_score INTEGER NOT NULL,
                decision_score INTEGER NOT NULL,
                choice TEXT NOT NULL,
                score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100),
                grade TEXT NOT NULL,
                threat_status TEXT NOT NULL,
                xp INTEGER NOT NULL,
                feedback TEXT NOT NULL,
                report_json TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE (player, mission_id)
            );
        """)

        db.execute("BEGIN IMMEDIATE")

        existing = db.execute("""
            SELECT player FROM players
            WHERE player = 'local'
        """).fetchone()

        if existing is None:

            old = db.execute("""
                SELECT xp, completed FROM progress
                WHERE player = 'local'
            """).fetchone()

            db.execute("""
                INSERT INTO players (player, current_mission)
                VALUES ('local', 1)
            """)

            db.execute("""
                INSERT OR IGNORE INTO mission_progress
                (player, mission_id, completed, xp)
                VALUES ('local', 1, ?, ?)
            """, (old["completed"], old["xp"]))

        for mission_id in MISSIONS:

            db.execute("""
                INSERT OR IGNORE INTO mission_progress
                (player, mission_id)
                VALUES ('local', ?)
            """, (mission_id,))

# ======================================================
# RATE LIMITING
# ======================================================

_RATE_LOCK = Lock()
_RATE_BUCKETS = {}
_RATE_MAX_KEYS = 20000
_RATE_NEXT_CLEANUP = 0.0


def rate_limit(rules):

    global _RATE_NEXT_CLEANUP

    with _RATE_LOCK:

        now = monotonic()

        if now >= _RATE_NEXT_CLEANUP:

            for key, (_, expires) in list(_RATE_BUCKETS.items()):

                if expires <= now:
                    del _RATE_BUCKETS[key]

            _RATE_NEXT_CLEANUP = now + 30

        pending = {}
        retry = 0

        for key, limit, seconds in rules:

            count, expires = _RATE_BUCKETS.get(
                key, (0, now + seconds)
            )

            if expires <= now:
                count, expires = 0, now + seconds

            if count >= limit:
                retry = max(retry, ceil(expires - now))

            pending[key] = (count + 1, expires)

        if retry:
            return retry

        new_keys = sum(
            key not in _RATE_BUCKETS
            for key in pending
        )

        if len(_RATE_BUCKETS) + new_keys > _RATE_MAX_KEYS:
            return 30

        _RATE_BUCKETS.update(pending)

        return 0


@app.before_request
def security_gate():

    if not PUBLIC_MODE:
        return

    if (
        request.path != "/"
        and not request.path.startswith("/api/")
    ):
        return

    if request.endpoint is None or request.method == "OPTIONS":
        return

    site = request.headers.get("Sec-Fetch-Site", "")
    origin = request.headers.get("Origin")

    if request.method not in ("GET", "HEAD"):

        if site == "cross-site":
            return jsonify(error="Origem não autorizada."), 403

        if origin:

            try:

                parsed = urlsplit(origin)

                valid = (
                    parsed.scheme == "https"
                    and parsed.netloc.lower() == request.host.lower()
                    and not parsed.path
                    and not parsed.query
                    and not parsed.fragment
                )

            except ValueError:
                valid = False

            if not valid:
                return jsonify(error="Origem não autorizada."), 403

        elif site != "same-origin":
            return jsonify(error="Origem não autorizada."), 403

    # O proxy sera configurado durante a hospedagem.

    ip = request.remote_addr or "unknown"
    player = session.get("player_id")

    rules = [
        (("global",), 1200, 60),
        (("ip", ip), 240, 60)
    ]

    if (
        isinstance(player, str)
        and re.fullmatch(r"[0-9a-f]{32}", player)
    ):

        rules.append(
            (("player", player), 120, 60)
        )

        if request.method == "POST":

            rules.append(
                (("write", player), 60, 60)
            )

    else:

        rules.extend([
            (("new-ip", ip), 12, 600),
            (("new-global",), 120, 600)
        ])

    retry = rate_limit(rules)

    if retry:

        response = jsonify(
            error="Muitas requisições. Aguarde e tente novamente."
        )

        response.status_code = 429
        response.headers["Retry-After"] = str(retry)

        return response

# ======================================================
# SESSOES INDIVIDUAIS
# ======================================================

def player_id():
    return g.player_id


@app.before_request
def prepare_player():

    if (
        request.path != "/"
        and not request.path.startswith("/api/")
    ):
        return

    if request.endpoint is None or request.method == "OPTIONS":
        return

    if request.method not in ("GET", "HEAD", "OPTIONS"):

        if request.headers.get("Sec-Fetch-Site") == "cross-site":
            return jsonify(error="Origem não autorizada."), 403

        origin = request.headers.get("Origin")

        if origin:

            try:
                parsed = urlsplit(origin)

            except ValueError:
                return jsonify(error="Origem não autorizada."), 403

            if (
                parsed.scheme not in ("http", "https")
                or parsed.netloc.lower() != request.host.lower()
            ):
                return jsonify(error="Origem não autorizada."), 403

    if LEGACY_LOCAL:

        if request.host.split(":")[0] not in (
            "127.0.0.1", "localhost"
        ):
            return jsonify(
                error="Modo legado somente local."
            ), 403

        g.player_id = "local"

    else:

        value = session.get("player_id")

        if (
            not isinstance(value, str)
            or not re.fullmatch(r"[0-9a-f]{32}", value)
        ):

            value = uuid4().hex

            session["player_id"] = value
            session.permanent = True

        g.player_id = value

    with connect() as db:

        existing = db.execute(
            "SELECT 1 FROM players WHERE player = ?",
            (player_id(),)
        ).fetchone()

        if existing is None:

            db.execute("BEGIN IMMEDIATE")

            db.execute("""
                INSERT OR IGNORE INTO players (player)
                VALUES (?)
            """, (player_id(),))

            db.executemany("""
                INSERT OR IGNORE INTO mission_progress
                (player, mission_id)
                VALUES (?, ?)
            """, [
                (player_id(), mid)
                for mid in MISSIONS
            ])


@app.after_request
def response_security(response):

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "same-origin"

    if (
        request.path == "/"
        or request.path.startswith("/api/")
    ):
        response.headers["Cache-Control"] = "no-store"

    return response


@app.errorhandler(413)
def request_too_large(error):

    return jsonify(
        error="Requisição muito grande."
    ), 413


@app.errorhandler(sqlite3.Error)
def database_error(error):

    app.logger.error(
        "Falha no banco: %s",
        type(error).__name__
    )

    return jsonify(
        error="Banco de dados temporariamente indisponível."
    ), 503

# ======================================================
# LIMITES DE CONSUMO DA IA
# ======================================================

def reserve_ai_request(db):

    if not AI_ENABLED or not GEMINI_API_KEY:
        return False

    day = db.execute(
        "SELECT date('now')"
    ).fetchone()[0]

    total = db.execute("""
        SELECT COALESCE(SUM(requests), 0)
        FROM ai_usage
        WHERE day = ?
    """, (day,)).fetchone()[0]

    row = db.execute("""
        SELECT requests
        FROM ai_usage
        WHERE day = ?
        AND player = ?
    """, (day, player_id())).fetchone()

    if (
        total >= AI_DAILY_GLOBAL
        or (row[0] if row else 0) >= AI_DAILY_PLAYER
    ):
        return False

    db.execute("""
        INSERT INTO ai_usage (day, player, requests)
        VALUES (?, ?, 1)
        ON CONFLICT(day, player)
        DO UPDATE SET requests = requests + 1
    """, (day, player_id()))

    return True

# ======================================================
# PROGRESSO DO JOGADOR
# ======================================================

def get_progress(db):

    rows = db.execute("""
        SELECT mission_id, completed, xp, choice
        FROM mission_progress
        WHERE player = ?
        ORDER BY mission_id
    """, (player_id(),)).fetchall()

    return {
        row["mission_id"]: dict(row)
        for row in rows
    }


def is_unlocked(mission_id, progress):

    if mission_id == 1:
        return True

    return bool(
        progress.get(mission_id - 1, {}).get("completed")
    )


def get_status(db):

    progress = get_progress(db)

    player = db.execute("""
        SELECT current_mission FROM players
        WHERE player = ?
    """, (player_id(),)).fetchone()

    current = player["current_mission"]

    if current not in MISSIONS:
        current = 1

    xp = sum(
        item["xp"]
        for item in progress.values()
    )

    completed = sum(
        bool(item["completed"])
        for item in progress.values()
    )

    stats = db.execute("""
        SELECT COUNT(*) AS total,
               AVG(score) AS average,
               MAX(score) AS best
        FROM investigation_reports
        WHERE player = ?
    """, (player_id(),)).fetchone()

    return {
        "version": VERSION,
        "xp": xp,
        "level": xp // 100 + 1,
        "current_mission": current,
        "completed": bool(progress[current]["completed"]),
        "completed_count": completed,
        "total_missions": len(MISSIONS),
        "campaign_completed": completed == len(MISSIONS),
        "reports_count": stats["total"],
        "average_score": round(stats["average"] or 0, 1),
        "best_score": stats["best"] or 0
    }

# ======================================================
# INVENTARIO
# ======================================================

EVIDENCE_TYPES = [
    ("logs", "Registro de segurança 01", "soc", 0),
    ("email", "Registro de segurança 02", "soc", 1),
    ("credentials", "Registro de segurança 03", "soc", 2),
    ("ip", "Registro de segurança 04", "server", 3),
    ("file", "Registro de segurança 05", "server", 4),
    ("network", "Relatório do incidente", "server", None)
]


def evidence_catalog(mission_id):

    mission = MISSIONS[mission_id]
    items = []

    for evidence_id, name, room, index in EVIDENCE_TYPES:

        if index is None:

            content = (
                f"{mission['metric_label']}: "
                f"{mission['metric_value']} | "
                f"Intervalo: {mission['interval']}"
            )

        else:

            content = mission["logs"][index][0]

        items.append({
            "id": evidence_id,
            "name": name,
            "room": room,
            "description": content,
            "mission_id": mission_id
        })

    return items


def get_inventory(db, mission_id):

    rows = db.execute("""
        SELECT evidence_id, collected_at
        FROM evidence_inventory
        WHERE player = ?
        AND mission_id = ?
    """, (player_id(), mission_id)).fetchall()

    collected = {
        row["evidence_id"]: row["collected_at"]
        for row in rows
    }

    items = evidence_catalog(mission_id)

    for item in items:

        item["collected"] = item["id"] in collected
        item["collected_at"] = collected.get(item["id"])

        if not item["collected"]:
            item["description"] = None

    count = sum(
        item["collected"]
        for item in items
    )

    return {
        "mission_id": mission_id,
        "items": items,
        "collected": count,
        "total": len(items),
        "ready": count == len(items)
    }

# ======================================================
# AVALIACAO DE DESEMPENHO
# ======================================================

def get_grade(score):

    if score >= 90:
        return "S"

    if score >= 80:
        return "A"

    if score >= 70:
        return "B"

    if score >= 60:
        return "C"

    return "D"


def generate_feedback(
    score, correct, choice, correlation_score
):

    if score == 100:

        return (
            "Excelente trabalho, analista. Você identificou "
            "a ameaça, correlacionou as evidências corretamente "
            "e selecionou a resposta operacional adequada."
        )

    messages = []

    if not correct:
        messages.append(
            "O diagnóstico precisa ser revisado."
        )

    if correlation_score < 20:
        messages.append(
            "Revise a relação entre as evidências "
            "e a hipótese apresentada."
        )

    if choice == "block":

        messages.append(
            "A resposta inicial foi útil, mas a investigação "
            "e a contenção precisam ser ampliadas."
        )

    elif choice == "ignore":

        messages.append(
            "Ignorar o incidente manteve a organização exposta."
        )

    if not messages:

        messages.append(
            "Bom trabalho, analista. Continue aprimorando "
            "suas técnicas de investigação."
        )

    return " ".join(messages)

# ======================================================
# CYBER AI ENGINE
# ======================================================

def generate_ai_feedback(report):

    fallback = report["feedback"]

    if not GEMINI_API_KEY:
        return fallback, "local"

    try:

        context = {
            key: report[key]
            for key in (
                "title",
                "score",
                "grade",
                "hypothesis_label",
                "correct_hypothesis",
                "hypothesis_correct",
                "correlation_score",
                "decision_label",
                "decision_message",
                "explanation"
            )
        }

        context["evidences"] = [
            {
                "registro": item["description"],
                "selecionada": item["id"] in report["selected_evidence"],
                "relevante": item["id"] in report["correct_evidence"]
            }
            for item in report["evidences"]
        ]

        with genai.Client(
            api_key=GEMINI_API_KEY,
            http_options=types.HttpOptions(
                timeout=15000,
                retry_options=types.HttpRetryOptions(
                    attempts=1
                )
            )
        ) as client:

            response = client.models.generate_content(
                model=GEMINI_MODEL,
                contents=json.dumps(
                    context,
                    ensure_ascii=False
                ),
                config=types.GenerateContentConfig(
                    system_instruction=(
                        "Você é CYBER, assistente de um jogo "
                        "educacional de segurança cibernética. "
                        "Analise a investigação fictícia em português "
                        "brasileiro. Explique acertos, erros e uma "
                        "recomendação defensiva. Não invente evidências, "
                        "não altere pontuação, classificação ou XP. "
                        "Não forneça instruções de ataque. "
                        "Use até 100 palavras, sem Markdown."
                    ),
                    temperature=0.4,
                    max_output_tokens=512
                )
            )

            feedback = (response.text or "").strip()

        if feedback:
            return feedback[:1500], "gemini"

        return fallback, "local"

    except Exception as error:

        app.logger.warning(
            "CYBER AI indisponível: %s",
            type(error).__name__
        )

        return fallback, "local"

# ======================================================
# RELATORIOS E PONTUACAO
# ======================================================

def get_report(db, mission_id):

    row = db.execute("""
        SELECT report_json, created_at
        FROM investigation_reports
        WHERE player = ?
        AND mission_id = ?
    """, (player_id(), mission_id)).fetchone()

    if row is None:
        return None

    report = json.loads(row["report_json"])

    report["created_at"] = row["created_at"]

    report.setdefault("feedback_source", "local")
    report.setdefault("ai_model", None)

    return report


def evaluate_investigation(
    mission_id,
    hypothesis,
    selected_evidence,
    choice,
    inventory
):

    mission = MISSIONS[mission_id]
    investigation = INVESTIGATIONS[mission_id]

    correct = hypothesis == investigation["correct"]

    evidence_score = 20
    diagnosis_score = 30 if correct else 0

    expected = set(investigation["key_evidence"])
    selected = set(selected_evidence)

    matches = len(
        expected.intersection(selected)
    )

    correlation_score = round(
        20 * matches / len(expected)
    )

    decision_score = {
        "investigate": 30,
        "block": 15,
        "ignore": 0
    }[choice]

    score = (
        evidence_score
        + diagnosis_score
        + correlation_score
        + decision_score
    )

    threat_status = {
        "investigate": "RESPOSTA ADEQUADA",
        "block": "RESPOSTA PARCIAL",
        "ignore": "AMEAÇA NÃO TRATADA"
    }[choice]

    result = mission["choices"][choice]

    feedback = generate_feedback(
        score,
        correct,
        choice,
        correlation_score
    )

    return {
        "version": VERSION,
        "mission_id": mission_id,
        "code": mission["code"],
        "title": mission["title"],
        "score": score,
        "grade": get_grade(score),
        "hypothesis": hypothesis,
        "hypothesis_label": investigation["options"][hypothesis],
        "hypothesis_correct": correct,
        "correct_hypothesis": investigation["options"][
            investigation["correct"]
        ],
        "explanation": investigation["explanation"],
        "selected_evidence": selected_evidence,
        "correct_evidence": investigation["key_evidence"],
        "evidence_count": inventory["collected"],
        "evidence_total": inventory["total"],
        "evidence_score": evidence_score,
        "diagnosis_score": diagnosis_score,
        "correlation_score": correlation_score,
        "decision_score": decision_score,
        "choice": choice,
        "decision_label": result["label"],
        "decision_message": result["message"],
        "threat_status": threat_status,
        "xp": result["xp"],
        "feedback": feedback,
        "evidences": inventory["items"]
    }


def save_report(db, report):

    db.execute("""
        INSERT INTO investigation_reports (
            player,
            mission_id,
            hypothesis,
            hypothesis_correct,
            selected_evidence,
            evidence_count,
            evidence_score,
            correlation_score,
            diagnosis_score,
            decision_score,
            choice,
            score,
            grade,
            threat_status,
            xp,
            feedback,
            report_json
        )
        VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, ?, ?
        )
    """, (
        player_id(),
        report["mission_id"],
        report["hypothesis"],
        int(report["hypothesis_correct"]),
        json.dumps(report["selected_evidence"]),
        report["evidence_count"],
        report["evidence_score"],
        report["correlation_score"],
        report["diagnosis_score"],
        report["decision_score"],
        report["choice"],
        report["score"],
        report["grade"],
        report["threat_status"],
        report["xp"],
        report["feedback"],
        json.dumps(report, ensure_ascii=False)
    ))

# ======================================================
# ROTAS PRINCIPAIS
# ======================================================

@app.get("/")
def index():

    return render_template("index.html")


@app.get("/api/status")
def status():

    with connect() as db:
        return jsonify(get_status(db))


@app.get("/api/missions")
def list_missions():

    with connect() as db:

        progress = get_progress(db)
        missions = []

        for mission_id, mission in MISSIONS.items():

            report = get_report(db, mission_id)

            missions.append({
                "id": mission_id,
                "code": mission["code"],
                "title": mission["title"],
                "difficulty": mission["difficulty"],
                "risk": mission["risk"],
                "completed": bool(
                    progress[mission_id]["completed"]
                ),
                "unlocked": is_unlocked(
                    mission_id, progress
                ),
                "xp": progress[mission_id]["xp"],
                "score": report["score"] if report else None,
                "grade": report["grade"] if report else None,
                "has_report": report is not None
            })

        return jsonify(missions)


@app.get("/api/missions/<int:mission_id>")
def mission_details(mission_id):

    if mission_id not in MISSIONS:
        return jsonify(
            error="Missão não encontrada."
        ), 404

    with connect() as db:

        progress = get_progress(db)

        if not is_unlocked(mission_id, progress):
            return jsonify(
                error="Missão bloqueada."
            ), 403

        mission = dict(MISSIONS[mission_id])

        mission["choices"] = [
            {
                "id": key,
                "label": value["label"]
            }
            for key, value in mission["choices"].items()
        ]

        mission["completed"] = bool(
            progress[mission_id]["completed"]
        )

        inventory = get_inventory(db, mission_id)

        mission["evidence_ready"] = inventory["ready"]

        visible_logs = []

        for item in inventory["items"]:

            if item["collected"] and item["id"] != "network":

                index = next(
                    entry[3]
                    for entry in EVIDENCE_TYPES
                    if entry[0] == item["id"]
                )

                visible_logs.append(
                    MISSIONS[mission_id]["logs"][index]
                )

        mission["logs"] = visible_logs
        mission["report"] = get_report(db, mission_id)

        return jsonify(mission)


@app.post("/api/missions/<int:mission_id>/select")
def select_mission(mission_id):

    if mission_id not in MISSIONS:
        return jsonify(error="Missão inválida."), 404

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        if not is_unlocked(
            mission_id, get_progress(db)
        ):
            return jsonify(error="Missão bloqueada."), 403

        db.execute("""
            UPDATE players
            SET current_mission = ?
            WHERE player = ?
        """, (mission_id, player_id()))

        return jsonify(get_status(db))

# ======================================================
# ROTAS DE INVESTIGACAO
# ======================================================

@app.get("/api/investigation")
def investigation_details():

    with connect() as db:

        status_data = get_status(db)
        mission_id = status_data["current_mission"]

        inventory = get_inventory(db, mission_id)
        investigation = INVESTIGATIONS[mission_id]

        ready = inventory["ready"]

        return jsonify({
            "mission_id": mission_id,
            "ready": ready,
            "completed": status_data["completed"],
            "collected": inventory["collected"],
            "total": inventory["total"],
            "question": (
                investigation["question"]
                if ready else None
            ),
            "hypotheses": [
                {
                    "id": key,
                    "label": value
                }
                for key, value in investigation["options"].items()
            ] if ready else [],
            "required_selection": 3,
            "evidences": inventory["items"],
            "report": get_report(db, mission_id)
        })


@app.post("/api/decision")
@app.post("/api/investigation/submit")
def decision():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify(error="Dados inválidos."), 400

    choice = data.get("choice")
    hypothesis = data.get("hypothesis")
    selected_evidence = data.get("selected_evidence")

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        status_data = get_status(db)
        mission_id = status_data["current_mission"]

        if status_data["completed"]:
            return jsonify(error="Missão já concluída."), 409

        if (
            type(data.get("mission_id")) is not int
            or data["mission_id"] != mission_id
        ):
            return jsonify(error="Informe a missão atual."), 409

        choices = MISSIONS[mission_id]["choices"]

        if (
            not isinstance(choice, str)
            or choice not in choices
        ):
            return jsonify(error="Decisão inválida."), 400

        inventory = get_inventory(db, mission_id)

        if not inventory["ready"]:

            return jsonify(
                error=(
                    "Colete todas as seis evidências "
                    "antes de concluir a investigação."
                ),
                collected=inventory["collected"],
                total=inventory["total"]
            ), 409

        investigation = INVESTIGATIONS[mission_id]

        if (
            not isinstance(hypothesis, str)
            or hypothesis not in investigation["options"]
        ):
            return jsonify(
                error="Selecione uma hipótese de investigação."
            ), 400

        if (
            not isinstance(selected_evidence, list)
            or len(selected_evidence) != 3
            or not all(
                isinstance(item, str)
                for item in selected_evidence
            )
        ):
            return jsonify(
                error="Selecione exatamente três evidências."
            ), 400

        if len(set(selected_evidence)) != 3:
            return jsonify(
                error="Não selecione evidências duplicadas."
            ), 400

        collected_ids = {
            item["id"]
            for item in inventory["items"]
            if item["collected"]
        }

        if not set(selected_evidence).issubset(collected_ids):
            return jsonify(
                error="Evidência inválida ou não coletada."
            ), 400

        report = evaluate_investigation(
            mission_id,
            hypothesis,
            selected_evidence,
            choice,
            inventory
        )

        save_report(db, report)

        db.execute("""
            UPDATE mission_progress
            SET completed = 1,
                xp = ?,
                choice = ?
            WHERE player = ?
            AND mission_id = ?
        """, (
            report["xp"],
            choice,
            player_id(),
            mission_id
        ))

        db.execute("""
            INSERT INTO decision_history
            (player, mission_id, choice, xp)
            VALUES (?, ?, ?, ?)
        """, (
            player_id(),
            mission_id,
            choice,
            report["xp"]
        ))

        saved_report = get_report(db, mission_id)

        saved_id = db.execute("""
            SELECT id
            FROM investigation_reports
            WHERE player = ?
            AND mission_id = ?
        """, (
            player_id(),
            mission_id
        )).fetchone()["id"]

        use_ai = reserve_ai_request(db)

    # Libera o banco antes da chamada externa.

    if use_ai:

        feedback, source = generate_ai_feedback(
            saved_report
        )

    else:

        feedback = saved_report["feedback"]
        source = "local"

    saved_report["feedback"] = feedback
    saved_report["feedback_source"] = source

    saved_report["ai_model"] = (
        GEMINI_MODEL
        if source == "gemini"
        else None
    )

    with connect() as db:

        cursor = db.execute("""
            UPDATE investigation_reports
            SET feedback = ?,
                report_json = ?
            WHERE id = ?
            AND player = ?
        """, (
            feedback,
            json.dumps(saved_report, ensure_ascii=False),
            saved_id,
            player_id()
        ))

        if not cursor.rowcount:
            return jsonify(
                error="A investigação foi reiniciada."
            ), 409

        return jsonify({
            "message": saved_report["decision_message"],
            "xp": saved_report["xp"],
            "score": saved_report["score"],
            "grade": saved_report["grade"],
            "report": saved_report,
            "status": get_status(db)
        })

# ======================================================
# HISTORICO DE RELATORIOS
# ======================================================

@app.get("/api/reports")
def list_reports():

    with connect() as db:

        rows = db.execute("""
            SELECT mission_id,
                   score,
                   grade,
                   xp,
                   threat_status,
                   created_at
            FROM investigation_reports
            WHERE player = ?
            ORDER BY mission_id
        """, (player_id(),)).fetchall()

        reports = []

        for row in rows:

            item = dict(row)

            item["title"] = MISSIONS[
                item["mission_id"]
            ]["title"]

            reports.append(item)

        return jsonify(reports)


@app.get("/api/reports/current")
def current_report():

    with connect() as db:

        mission_id = get_status(db)["current_mission"]
        report = get_report(db, mission_id)

        if report is None:
            return jsonify(
                error="Nenhum relatório disponível."
            ), 404

        return jsonify(report)


@app.get("/api/reports/<int:mission_id>")
def mission_report(mission_id):

    if mission_id not in MISSIONS:
        return jsonify(error="Missão inválida."), 404

    with connect() as db:

        report = get_report(db, mission_id)

        if report is None:
            return jsonify(
                error="Relatório não encontrado."
            ), 404

        return jsonify(report)

# ======================================================
# NOVO JOGO
# ======================================================

@app.post("/api/new-game")
def new_game():

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        db.execute("""
            UPDATE mission_progress
            SET completed = 0,
                xp = 0,
                choice = NULL
            WHERE player = ?
        """, (player_id(),))

        db.execute("""
            UPDATE players
            SET current_mission = 1
            WHERE player = ?
        """, (player_id(),))

        db.execute("""
            DELETE FROM decision_history
            WHERE player = ?
        """, (player_id(),))

        db.execute("""
            DELETE FROM evidence_inventory
            WHERE player = ?
        """, (player_id(),))

        db.execute("""
            DELETE FROM investigation_reports
            WHERE player = ?
        """, (player_id(),))

        db.execute("""
            UPDATE progress
            SET xp = 0, completed = 0
            WHERE player = ?
        """, (player_id(),))

        return jsonify(get_status(db))

# ======================================================
# RESET INDIVIDUAL
# ======================================================

@app.post("/api/reset")
def reset():

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        mission_id = get_status(db)["current_mission"]

        db.execute("""
            UPDATE mission_progress
            SET completed = 0,
                xp = 0,
                choice = NULL
            WHERE player = ?
            AND mission_id >= ?
        """, (
            player_id(),
            mission_id
        ))

        db.execute("""
            DELETE FROM decision_history
            WHERE player = ?
            AND mission_id >= ?
        """, (
            player_id(),
            mission_id
        ))

        db.execute("""
            DELETE FROM evidence_inventory
            WHERE player = ?
            AND mission_id >= ?
        """, (
            player_id(),
            mission_id
        ))

        db.execute("""
            DELETE FROM investigation_reports
            WHERE player = ?
            AND mission_id >= ?
        """, (
            player_id(),
            mission_id
        ))

        if mission_id == 1:

            db.execute("""
                UPDATE progress
                SET xp = 0,
                    completed = 0
                WHERE player = ?
            """, (player_id(),))

        return jsonify(get_status(db))

# ======================================================
# HISTORICO DE DECISOES
# ======================================================

@app.get("/api/history")
def history():

    with connect() as db:

        rows = db.execute("""
            SELECT id,
                   mission_id,
                   choice,
                   xp,
                   created_at
            FROM decision_history
            WHERE player = ?
            ORDER BY id DESC
        """, (player_id(),)).fetchall()

        return jsonify([
            dict(row)
            for row in rows
        ])

# ======================================================
# ROTAS DE EVIDENCIAS
# ======================================================

@app.get("/api/evidence")
def list_evidence():

    with connect() as db:

        mission_id = get_status(db)["current_mission"]

        return jsonify(
            get_inventory(db, mission_id)
        )


@app.post("/api/evidence/collect")
def collect_evidence():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify(error="Dados inválidos."), 400

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        status_data = get_status(db)
        mission_id = status_data["current_mission"]

        if status_data["completed"]:
            return jsonify(
                error="Missão já concluída."
            ), 409

        if (
            type(data.get("mission_id")) is not int
            or data["mission_id"] != mission_id
        ):
            return jsonify(
                error="A missão atual foi alterada."
            ), 409

        evidence = next(
            (
                item
                for item in evidence_catalog(mission_id)
                if item["id"] == data.get("evidence_id")
            ),
            None
        )

        if evidence is None:
            return jsonify(
                error="Evidência inválida."
            ), 404

        if evidence["room"] != data.get("room"):
            return jsonify(
                error="Ambiente incorreto."
            ), 400

        cursor = db.execute("""
            INSERT OR IGNORE INTO evidence_inventory
            (player, mission_id, evidence_id)
            VALUES (?, ?, ?)
        """, (
            player_id(),
            mission_id,
            evidence["id"]
        ))

        inventory = get_inventory(db, mission_id)

        message = (
            "Evidência coletada!"
            if cursor.rowcount
            else "Evidência já coletada."
        )

        if inventory["ready"]:
            message += " Investigação disponível!"

        return jsonify({
            "message": message,
            "inventory": inventory,
            "investigation_ready": inventory["ready"]
        })

# ======================================================
# INICIALIZACAO
# ======================================================

init_db()

if __name__ == "__main__":

    print("=" * 55)

    print(f"CYBER DEFENSE AI - V{VERSION}")
    print("HOSTING AND SECURITY UPDATE")

    print(
        "Ambiente:",
        "PUBLICO" if PUBLIC_MODE else "LOCAL"
    )

    print(
        "SQLite:",
        "DELETE" if PUBLIC_MODE else "WAL"
    )

    print(
        "Gemini:",
        "CONFIGURADO"
        if AI_ENABLED and GEMINI_API_KEY
        else "FALLBACK LOCAL"
    )

    print(
        "Rate Limiting:",
        "ATIVO" if PUBLIC_MODE else "MODO LOCAL"
    )

    if not secret:

        print(
            "AVISO: SECRET_KEY temporaria; "
            "sessoes nao sobrevivem ao reinicio."
        )

    print("Sistema inicializado.")
    print("=" * 55)

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
