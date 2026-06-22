import datetime
import uuid

from pydantic import BaseModel

from app.models.voto import ModoVoto


class VotoCreate(BaseModel):
    eleicao_id: uuid.UUID
    chapa_id: uuid.UUID
    modo: ModoVoto


class VotoResponse(BaseModel):
    comprovante_hash: str
    votado_em: datetime.datetime


class EleitorStatusResponse(BaseModel):
    ja_votou: bool
    comprovante_hash: str | None
    pode_votar: bool


class ApuracaoChapa(BaseModel):
    chapa_id: uuid.UUID
    numero: int
    nome: str
    votos: int
    percentual: float


class ApuracaoResponse(BaseModel):
    eleicao_id: uuid.UUID
    total_votos: int
    chapas: list[ApuracaoChapa]
    atualizado_em: datetime.datetime
