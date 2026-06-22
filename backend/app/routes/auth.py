from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.auth import EleitorLoginRequest, StaffLoginRequest, TokenResponse
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/eleitor", response_model=TokenResponse)
def auth_eleitor(payload: EleitorLoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    resultado = auth_service.login_eleitor(db, payload.cpf, payload.nascimento)
    return TokenResponse(**resultado)


@router.post("/staff", response_model=TokenResponse)
def auth_staff(payload: StaffLoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    resultado = auth_service.login_staff(db, payload.email, payload.senha)
    return TokenResponse(**resultado)
