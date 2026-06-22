import re
import uuid
from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, field_validator

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class PapelStaff(str, Enum):
    ADMIN = "ADMIN"
    MESA = "MESA"


class UsuarioCreate(BaseModel):
    nome: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=120)
    senha: str = Field(..., min_length=8, max_length=128)
    papel: PapelStaff

    @field_validator("email")
    @classmethod
    def validar_email(cls, valor: str) -> str:
        email = valor.strip().lower()
        if not EMAIL_REGEX.fullmatch(email):
            raise ValueError("E-mail inválido")
        return email


class UsuarioResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    nome: str
    email: str
    papel: str
    ativo: bool
    created_at: datetime | None = None
