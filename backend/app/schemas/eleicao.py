import uuid

from pydantic import BaseModel, ConfigDict, Field


class EleicaoCreate(BaseModel):
    ano: int = Field(..., ge=2000, le=2100)
    nome: str = Field(..., min_length=1, max_length=120)


class EleicaoUpdate(BaseModel):
    ano: int = Field(..., ge=2000, le=2100)
    nome: str = Field(..., min_length=1, max_length=120)
    modo_terminal_habilitado: bool = False


class EleicaoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    ano: int
    nome: str
    status: str
    modo_terminal_habilitado: bool
