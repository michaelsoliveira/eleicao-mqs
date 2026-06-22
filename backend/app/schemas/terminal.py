import uuid

from pydantic import BaseModel


class TerminalAbrirResponse(BaseModel):
    access_token: str
    eleicao_id: uuid.UUID


class VotoTerminalCreate(BaseModel):
    chapa_id: uuid.UUID


class VotoTerminalResponse(BaseModel):
    mensagem: str
