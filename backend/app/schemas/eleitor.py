import uuid

from pydantic import BaseModel, ConfigDict


class EleitorResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    nome: str
    turma: str | None
    matricula: str | None
    ja_votou: bool
    ativo: bool
