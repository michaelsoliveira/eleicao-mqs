from collections.abc import Callable

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decodificar_token
from app.models.usuario import Papel

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/staff", auto_error=False)


class TokenPayload:
    def __init__(self, sub: str | None, papel: str, eleicao_id: str | None = None):
        self.sub = sub
        self.papel = papel
        self.eleicao_id = eleicao_id


def get_current_token(token: str | None = Depends(oauth2_scheme)) -> TokenPayload:
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Não autenticado")
    try:
        payload = decodificar_token(token)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc
    return TokenPayload(sub=payload.get("sub"), papel=payload["papel"], eleicao_id=payload.get("eleicao_id"))


def require_papel(*papeis: Papel) -> Callable[[TokenPayload], TokenPayload]:
    def checker(token: TokenPayload = Depends(get_current_token)) -> TokenPayload:
        if token.papel not in {p.value for p in papeis}:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso negado para este papel")
        return token

    return checker


__all__ = ["get_db", "get_current_token", "require_papel", "TokenPayload"]
