from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.security import CPF_REGEX, NASCIMENTO_REGEX, nascimento_valido


class EleitorLoginRequest(BaseModel):
    cpf: str = Field(..., pattern=CPF_REGEX.pattern)
    nascimento: str = Field(..., pattern=NASCIMENTO_REGEX.pattern)

    @field_validator("nascimento")
    @classmethod
    def valida_data(cls, valor: str) -> str:
        if not nascimento_valido(valor):
            raise ValueError("Data de nascimento inválida")
        return valor


class StaffLoginRequest(BaseModel):
    email: str
    senha: str


class TokenResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    access_token: str
    refresh_token: str | None = None
    token_type: str = "bearer"
    papel: str
    redirect: str
