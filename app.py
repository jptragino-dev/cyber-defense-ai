
from flask import Flask, jsonify, render_template, request
from pathlib import Path
import sqlite3
import os

app = Flask(__name__)
app.json.ensure_ascii = False
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-before-deployment")

DB = Path(__file__).with_name("game.db")


# ==========================================
# MISSÕES
# ==========================================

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
            ("investigate", "Investigar conta",
             "Você confirmou uma sessão suspeita e preservou evidências.", 30),
            ("block", "Revogar sessão",
             "A sessão suspeita foi revogada no ambiente simulado.", 20),
            ("ignore", "Ignorar alerta",
             "O alerta foi encerrado sem evidências suficientes.", 0)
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
            ("investigate", "Analisar e isolar mensagens",
             "Você identificou a campanha de phishing e isolou as mensagens suspeitas.", 50),
            ("block", "Bloquear remetente",
             "O remetente foi bloqueado, mas ainda é necessário avaliar os usuários afetados.", 25),
            ("ignore", "Ignorar mensagens",
             "Os usuários permaneceram expostos à campanha simulada.", 0)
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
            ("investigate", "Isolar e investigar estação",
             "A estação foi isolada e as evidências foram preservadas.", 75),
            ("block", "Bloquear processo",
             "O processo foi interrompido, mas a investigação ficou incompleta.", 35),
            ("ignore", "Ignorar detecção",
             "A ameaça simulada permaneceu ativa.", 0)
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
            ("investigate", "Conter e investigar vazamento",
             "Você conteve a transferência e preservou os registros do incidente.", 100),
            ("block", "Bloquear transferência",
             "A transferência foi interrompida, mas o alcance do incidente não foi avaliado.", 50),
            ("ignore", "Ignorar transferência",
             "O vazamento simulado não foi contido.", 0)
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
            ("investigate", "Ativar resposta a incidentes",
             "Você iniciou a contenção, preservou evidências e planejou a recuperação.", 150),
            ("block", "Isolar sistemas afetados",
             "Os sistemas foram isolados, mas a recuperação ainda precisa ser planejada.", 75),
            ("ignore", "Ignorar incidente",
             "O ransomware simulado continuou comprometendo a operação.", 0)
        ]
    )
}


# ==========================================
# BANCO DE DADOS
# ==========================================

def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.row_factory = sqlite3.Row
    return db


def init_db():

    with connect() as db:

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
        """)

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


def get_progress(db):

    rows = db.execute("""
        SELECT mission_id, completed, xp, choice
        FROM mission_progress
        WHERE player = 'local'
        ORDER BY mission_id
    """).fetchall()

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
        WHERE player = 'local'
    """).fetchone()

    current = player["current_mission"]

    if current not in MISSIONS:
        current = 1

    xp = sum(item["xp"] for item in progress.values())

    completed = sum(
        bool(item["completed"])
        for item in progress.values()
    )

    return {
        "xp": xp,
        "level": xp // 100 + 1,
        "current_mission": current,
        "completed": bool(progress[current]["completed"]),
        "completed_count": completed,
        "total_missions": len(MISSIONS),
        "campaign_completed": completed == len(MISSIONS)
    }


# ==========================================
# INVENTÁRIO DE EVIDÊNCIAS
# ==========================================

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
        WHERE player = 'local'
        AND mission_id = ?
    """, (mission_id,)).fetchall()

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

    return {
        "mission_id": mission_id,
        "items": items,
        "collected": sum(item["collected"] for item in items),
        "total": len(items)
    }


# ==========================================
# ROTAS
# ==========================================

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

        return jsonify([
            {
                "id": mission_id,
                "code": mission["code"],
                "title": mission["title"],
                "difficulty": mission["difficulty"],
                "risk": mission["risk"],
                "completed": bool(progress[mission_id]["completed"]),
                "unlocked": is_unlocked(mission_id, progress),
                "xp": progress[mission_id]["xp"]
            }
            for mission_id, mission in MISSIONS.items()
        ])


@app.get("/api/missions/<int:mission_id>")
def mission_details(mission_id):

    if mission_id not in MISSIONS:
        return jsonify(error="Missão não encontrada."), 404

    with connect() as db:

        progress = get_progress(db)

        if not is_unlocked(mission_id, progress):
            return jsonify(error="Missão bloqueada."), 403

        mission = dict(MISSIONS[mission_id])

        mission["choices"] = [
            {"id": key, "label": value["label"]}
            for key, value in mission["choices"].items()
        ]

        mission["completed"] = bool(
            progress[mission_id]["completed"]
        )

        return jsonify(mission)


@app.post("/api/missions/<int:mission_id>/select")
def select_mission(mission_id):

    if mission_id not in MISSIONS:
        return jsonify(error="Missão inválida."), 404

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        if not is_unlocked(mission_id, get_progress(db)):
            return jsonify(error="Missão bloqueada."), 403

        db.execute("""
            UPDATE players SET current_mission = ?
            WHERE player = 'local'
        """, (mission_id,))

        return jsonify(get_status(db))


@app.post("/api/decision")
def decision():

    data = request.get_json(silent=True) or {}

    if not isinstance(data, dict):
        return jsonify(error="Dados inválidos."), 400

    choice = data.get("choice")

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        status_data = get_status(db)
        mission_id = status_data["current_mission"]

        if status_data["completed"]:
            return jsonify(error="Missão já concluída."), 409

        choices = MISSIONS[mission_id]["choices"]

        if not isinstance(choice, str) or choice not in choices:
            return jsonify(error="Decisão inválida."), 400

        result = choices[choice]

        db.execute("""
            UPDATE mission_progress
            SET completed = 1, xp = ?, choice = ?
            WHERE player = 'local' AND mission_id = ?
        """, (result["xp"], choice, mission_id))

        db.execute("""
            INSERT INTO decision_history
            (player, mission_id, choice, xp)
            VALUES ('local', ?, ?, ?)
        """, (mission_id, choice, result["xp"]))

        return jsonify({
            "message": result["message"],
            "xp": result["xp"],
            "status": get_status(db)
        })


@app.post("/api/new-game")
def new_game():

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        db.execute("""
            UPDATE mission_progress
            SET completed = 0, xp = 0, choice = NULL
            WHERE player = 'local'
        """)

        db.execute("""
            UPDATE players SET current_mission = 1
            WHERE player = 'local'
        """)

        db.execute("""
            DELETE FROM decision_history
            WHERE player = 'local'
        """)

        db.execute("""
            DELETE FROM evidence_inventory
            WHERE player = 'local'
        """)

        db.execute("""
            UPDATE progress SET xp = 0, completed = 0
            WHERE player = 'local'
        """)

        return jsonify(get_status(db))


@app.post("/api/reset")
def reset():

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        mission_id = get_status(db)["current_mission"]

        db.execute("""
            UPDATE mission_progress
            SET completed = 0, xp = 0, choice = NULL
            WHERE player = 'local' AND mission_id >= ?
        """, (mission_id,))

        db.execute("""
            DELETE FROM decision_history
            WHERE player = 'local' AND mission_id >= ?
        """, (mission_id,))

        db.execute("""
            DELETE FROM evidence_inventory
            WHERE player = 'local' AND mission_id >= ?
        """, (mission_id,))

        return jsonify(get_status(db))


@app.get("/api/history")
def history():

    with connect() as db:

        rows = db.execute("""
            SELECT * FROM decision_history
            WHERE player = 'local'
            ORDER BY id DESC
        """).fetchall()

        return jsonify([dict(row) for row in rows])


@app.get("/api/evidence")
def list_evidence():

    with connect() as db:

        mission_id = get_status(db)["current_mission"]

        return jsonify(get_inventory(db, mission_id))


@app.post("/api/evidence/collect")
def collect_evidence():

    data = request.get_json(silent=True) or {}

    if not isinstance(data, dict):
        return jsonify(error="Dados inválidos."), 400

    with connect() as db:

        db.execute("BEGIN IMMEDIATE")

        mission_id = get_status(db)["current_mission"]

        if data.get("mission_id") != mission_id:
            return jsonify(error="A missão atual foi alterada."), 409

        evidence = next(
            (
                item for item in evidence_catalog(mission_id)
                if item["id"] == data.get("evidence_id")
            ),
            None
        )

        if evidence is None:
            return jsonify(error="Evidência inválida."), 404

        if evidence["room"] != data.get("room"):
            return jsonify(error="Ambiente incorreto."), 400

        cursor = db.execute("""
            INSERT OR IGNORE INTO evidence_inventory
            (player, mission_id, evidence_id)
            VALUES ('local', ?, ?)
        """, (mission_id, evidence["id"]))

        return jsonify({
            "message": (
                "Evidência coletada!"
                if cursor.rowcount
                else "Evidência já coletada."
            ),
            "inventory": get_inventory(db, mission_id)
        })


# ==========================================
# INICIALIZAÇÃO
# ==========================================

init_db()

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
