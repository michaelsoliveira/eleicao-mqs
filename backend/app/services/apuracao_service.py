import uuid
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.chapa import Chapa
from app.models.voto import Voto
from app.schemas.voto import ApuracaoChapa, ApuracaoResponse


def apurar(db: Session, eleicao_id: uuid.UUID) -> ApuracaoResponse:
    contagem = dict(
        db.execute(
            select(Voto.chapa_id, func.count())
            .where(Voto.eleicao_id == eleicao_id)
            .group_by(Voto.chapa_id)
        ).all()
    )
    total_votos = sum(contagem.values())

    chapas = db.execute(select(Chapa).where(Chapa.eleicao_id == eleicao_id).order_by(Chapa.numero)).scalars().all()

    resultado = []
    for chapa in chapas:
        votos = contagem.get(chapa.id, 0)
        percentual = round((votos / total_votos) * 100, 1) if total_votos else 0.0
        resultado.append(
            ApuracaoChapa(chapa_id=chapa.id, numero=chapa.numero, nome=chapa.nome, votos=votos, percentual=percentual)
        )

    return ApuracaoResponse(
        eleicao_id=eleicao_id,
        total_votos=total_votos,
        chapas=resultado,
        atualizado_em=datetime.now(timezone.utc),
    )
