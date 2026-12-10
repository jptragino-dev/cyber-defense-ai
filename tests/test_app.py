def test_pagina_inicial(client):
    resposta = client.get("/")
    assert resposta.status_code == 200
    assert resposta.headers["X-Frame-Options"] == "DENY"


def test_status_inicial(client):
    dados = client.get("/api/status").get_json()
    assert dados["current_mission"] == 1
    assert dados["completed"] is False


def test_lista_missoes_com_apenas_a_primeira_liberada(client):
    missoes = client.get("/api/missions").get_json()
    assert len(missoes) == len(client.module.MISSIONS)
    assert missoes[0]["unlocked"] is True
    assert all(not m["unlocked"] for m in missoes[1:])


def test_missao_inexistente_retorna_404(client):
    assert client.get("/api/missions/999").status_code == 404


def test_missao_bloqueada_nao_pode_ser_selecionada(client):
    assert client.post("/api/missions/2/select").status_code == 403


def test_coleta_de_evidencia_no_ambiente_errado(client):
    resposta = client.post(
        "/api/evidence/collect",
        json={"mission_id": 1, "evidence_id": "logs", "room": "server"},
    )
    assert resposta.status_code == 400


def test_nao_conclui_sem_todas_as_evidencias(client):
    escolha = next(iter(client.module.MISSIONS[1]["choices"]))
    resposta = client.post("/api/investigation/submit", json={
        "mission_id": 1,
        "choice": escolha,
        "hypothesis": "b",
        "selected_evidence": ["logs", "ip", "file"],
    })
    assert resposta.status_code == 409


def coletar_tudo(client, mission_id):
    for item in client.module.evidence_catalog(mission_id):
        resposta = client.post("/api/evidence/collect", json={
            "mission_id": mission_id,
            "evidence_id": item["id"],
            "room": item["room"],
        })
        assert resposta.status_code == 200
    return resposta.get_json()


def test_fluxo_completo_da_primeira_missao(client):
    final = coletar_tudo(client, 1)
    assert final["investigation_ready"] is True

    investigacao = client.module.INVESTIGATIONS[1]
    escolha = next(iter(client.module.MISSIONS[1]["choices"]))

    resposta = client.post("/api/investigation/submit", json={
        "mission_id": 1,
        "choice": escolha,
        "hypothesis": investigacao["correct"],
        "selected_evidence": investigacao["key_evidence"],
    })
    assert resposta.status_code == 200

    dados = resposta.get_json()
    assert dados["score"] > 0
    assert dados["report"]["feedback"]

    missoes = client.get("/api/missions").get_json()
    assert missoes[0]["completed"] is True
    assert missoes[1]["unlocked"] is True


def test_evidencias_duplicadas_sao_recusadas(client):
    coletar_tudo(client, 1)
    escolha = next(iter(client.module.MISSIONS[1]["choices"]))
    resposta = client.post("/api/investigation/submit", json={
        "mission_id": 1,
        "choice": escolha,
        "hypothesis": "b",
        "selected_evidence": ["logs", "logs", "ip"],
    })
    assert resposta.status_code == 400


def test_dados_das_missoes_sao_consistentes(client):
    module = client.module
    assert module.MISSIONS.keys() == module.INVESTIGATIONS.keys()
    ids_evidencias = {e[0] for e in module.EVIDENCE_TYPES}
    for mission_id, investigacao in module.INVESTIGATIONS.items():
        assert investigacao["correct"] in investigacao["options"]
        assert set(investigacao["key_evidence"]) <= ids_evidencias
        assert len(module.MISSIONS[mission_id]["logs"]) >= 5
