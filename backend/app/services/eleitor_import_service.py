import csv
import io
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import cpf_hash, normalizar_cpf
from app.models.eleitor import Eleitor

CAMPOS_ESPERADOS = 5  # nome, cpf, nascimento, turma, matricula


def importar_csv(db: Session, eleicao_id: uuid.UUID, conteudo: bytes) -> dict:
    texto = conteudo.decode("utf-8-sig")
    leitor = csv.reader(io.StringIO(texto))

    existentes = {
        row.cpf_hash
        for row in db.execute(select(Eleitor.cpf_hash).where(Eleitor.eleicao_id == eleicao_id)).all()
    }

    criados = 0
    ignorados = 0
    total = 0

    for linha in leitor:
        if not linha or len(linha) < CAMPOS_ESPERADOS:
            continue
        total += 1
        nome, cpf_bruto, nascimento, turma, matricula = (campo.strip() for campo in linha[:CAMPOS_ESPERADOS])
        cpf = normalizar_cpf(cpf_bruto)
        hash_cpf = cpf_hash(cpf)

        if hash_cpf in existentes:
            ignorados += 1
            continue

        eleitor = Eleitor(
            id=uuid.uuid4(),
            eleicao_id=eleicao_id,
            nome=nome,
            cpf_hash=hash_cpf,
            nascimento=nascimento,
            turma=turma or None,
            matricula=matricula or None,
        )
        db.add(eleitor)
        existentes.add(hash_cpf)
        criados += 1

    db.commit()
    return {"criados": criados, "ignorados": ignorados, "total": total}
