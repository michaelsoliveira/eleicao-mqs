from pydantic import BaseModel


class ErrorResponse(BaseModel):
    detail: str


class ImportResultado(BaseModel):
    criados: int
    ignorados: int
    total: int
