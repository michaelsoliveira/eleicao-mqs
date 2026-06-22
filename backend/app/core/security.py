import hashlib
import re
import time
from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import UUID

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

CPF_REGEX = re.compile(r"^\d{11}$")
NASCIMENTO_REGEX = re.compile(r"^\d{8}$")


def hash_senha(senha: str) -> str:
    return pwd_context.hash(senha)


def verificar_senha(senha: str, senha_hash: str) -> bool:
    return pwd_context.verify(senha, senha_hash)


def normalizar_cpf(cpf: str) -> str:
    return re.sub(r"\D", "", cpf)


def cpf_valido(cpf: str) -> bool:
    return bool(CPF_REGEX.fullmatch(cpf))


def nascimento_valido(nascimento: str) -> bool:
    if not NASCIMENTO_REGEX.fullmatch(nascimento):
        return False
    dia, mes, ano = int(nascimento[:2]), int(nascimento[2:4]), int(nascimento[4:])
    try:
        datetime(ano, mes, dia)
    except ValueError:
        return False
    return True


def cpf_hash(cpf: str) -> str:
    return hashlib.sha256(f"{cpf}{settings.SECRET_KEY}".encode()).hexdigest()


def cpf_mascarado(cpf: str) -> str:
    return f"***.***.{cpf[6:9]}-{cpf[9:]}"


def criar_access_token(subject: str, papel: str, extra: dict[str, Any] | None = None) -> str:
    expira = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {"sub": subject, "papel": papel, "exp": expira, "type": "access"}
    if extra:
        payload.update(extra)
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def criar_token_terminal(eleicao_id: UUID) -> str:
    """Token de sessão do Modo Terminal: sem identidade de eleitor (sub),
    apenas papel TERMINAL e a eleição vinculada. Validade mais longa pois
    representa a sessão da mesa, não de um eleitor individual."""
    expira = datetime.now(timezone.utc) + timedelta(hours=settings.TERMINAL_TOKEN_EXPIRE_HOURS)
    payload = {"papel": "TERMINAL", "eleicao_id": str(eleicao_id), "exp": expira, "type": "terminal"}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def criar_refresh_token(subject: str, papel: str) -> str:
    expira = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {"sub": subject, "papel": papel, "exp": expira, "type": "refresh"}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def decodificar_token(token: str) -> dict[str, Any]:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
    except JWTError as exc:
        raise ValueError("Token inválido ou expirado") from exc


class RateLimiter:
    """Limita tentativas de login por identificador (CPF/login) em memória."""

    def __init__(self, max_tentativas: int = 5, janela_segundos: int = 900):
        self.max_tentativas = max_tentativas
        self.janela_segundos = janela_segundos
        self._tentativas: dict[str, list[float]] = {}

    def bloqueado(self, identificador: str) -> bool:
        agora = time.monotonic()
        tentativas = self._tentativas.get(identificador, [])
        tentativas = [t for t in tentativas if agora - t < self.janela_segundos]
        self._tentativas[identificador] = tentativas
        return len(tentativas) >= self.max_tentativas

    def registrar_falha(self, identificador: str) -> None:
        self._tentativas.setdefault(identificador, []).append(time.monotonic())

    def limpar(self, identificador: str) -> None:
        self._tentativas.pop(identificador, None)


login_rate_limiter = RateLimiter()
