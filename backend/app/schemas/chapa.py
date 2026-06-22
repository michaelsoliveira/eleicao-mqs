import re
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.candidato import Cargo

COR_HEX_REGEX = re.compile(r"^#[0-9A-Fa-f]{6}$")


class CandidatoCreate(BaseModel):
    nome: str = Field(..., min_length=1, max_length=120)
    cargo: Cargo
    ordem: int = 0


class CandidatoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    nome: str
    cargo: str
    ordem: int


class ChapaCreate(BaseModel):
    eleicao_id: uuid.UUID
    numero: int = Field(..., ge=1, le=99)
    nome: str = Field(..., min_length=1, max_length=120)
    slogan: str | None = Field(None, max_length=200)
    cor_destaque: str | None = None
    candidatos: list[CandidatoCreate]

    @field_validator("cor_destaque")
    @classmethod
    def valida_cor(cls, valor: str | None) -> str | None:
        if valor is not None and not COR_HEX_REGEX.fullmatch(valor):
            raise ValueError("cor_destaque deve estar no formato #RRGGBB")
        return valor

    @model_validator(mode="after")
    def valida_presidente(self) -> "ChapaCreate":
        if not any(c.cargo == Cargo.PRESIDENTE for c in self.candidatos):
            raise ValueError("Chapa precisa de ao menos um candidato com cargo PRESIDENTE")
        return self


class ChapaUpdate(BaseModel):
    numero: int | None = Field(None, ge=1, le=99)
    nome: str | None = Field(None, min_length=1, max_length=120)
    slogan: str | None = Field(None, max_length=200)
    cor_destaque: str | None = None

    @field_validator("cor_destaque")
    @classmethod
    def valida_cor(cls, valor: str | None) -> str | None:
        if valor is not None and not COR_HEX_REGEX.fullmatch(valor):
            raise ValueError("cor_destaque deve estar no formato #RRGGBB")
        return valor


class ChapaResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    numero: int
    nome: str
    slogan: str | None
    cor_destaque: str | None
    foto_url: str | None
    ativa: bool
    candidatos: list[CandidatoResponse]
