import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.exceptions import ConflictError, DomainError, ForbiddenError, NotFoundError, UnauthorizedError
from app.routes import apuracao, auth, chapas, eleicoes, eleitores, terminal, votos
from app.routes.admin import eleitores as admin_eleitores
from app.routes.admin import usuarios as admin_usuarios

app = FastAPI(title="Eleição MQS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.STATIC_DIR, exist_ok=True)
app.mount(settings.STATIC_URL_PATH, StaticFiles(directory=settings.STATIC_DIR), name="static")

DOMAIN_ERROR_STATUS = {
    NotFoundError: 404,
    ConflictError: 409,
    ForbiddenError: 403,
    UnauthorizedError: 401,
}


@app.exception_handler(DomainError)
def domain_error_handler(request: Request, exc: DomainError) -> JSONResponse:
    status_code = DOMAIN_ERROR_STATUS.get(type(exc), 400)
    return JSONResponse(status_code=status_code, content={"detail": exc.message})


app.include_router(auth.router, prefix="/api/v1")
app.include_router(admin_eleitores.router, prefix="/api/v1")
app.include_router(admin_usuarios.router, prefix="/api/v1")
app.include_router(chapas.router, prefix="/api/v1")
app.include_router(votos.router, prefix="/api/v1")
app.include_router(eleitores.router, prefix="/api/v1")
app.include_router(apuracao.router, prefix="/api/v1")
app.include_router(eleicoes.router, prefix="/api/v1")
app.include_router(terminal.router, prefix="/api/v1")


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
