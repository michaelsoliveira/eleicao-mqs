"""Cria usuários admin/mesa e importa eleitores de exemplo. Uso: python -m scripts.seed_admin"""
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal
from app.core.security import hash_senha
from app.models.eleicao import Eleicao, EleicaoStatus
from app.models.usuario import Papel, Usuario
from app.services.eleitor_import_service import importar_csv

CSV_EXEMPLO = (
    "Silva,04576213268,15032008,3º A,2024001\n"
    "Santos,98765432100,22072008,3º B,2024002\n"
)


def seed() -> None:
    db = SessionLocal()
    try:
        eleicao = db.query(Eleicao).filter_by(ano=2026).first()
        if not eleicao:
            eleicao = Eleicao(id=uuid.uuid4(), ano=2026, nome="Eleição Grêmio 2026", status=EleicaoStatus.ABERTA.value)
            db.add(eleicao)
            db.commit()

        if not db.query(Usuario).filter_by(email="michaelsoliveira@gmail.com").first():
            db.add(
                Usuario(
                    id=uuid.uuid4(),
                    nome="Administrador",
                    email="michaelsoliveira@gmail.com",
                    senha_hash=hash_senha("Mqs@2026"),
                    papel=Papel.ADMIN.value,
                )
            )
        if not db.query(Usuario).filter_by(email="smithmichael_ap@hotmail.com").first():
            db.add(
                Usuario(
                    id=uuid.uuid4(),
                    nome="Mesa Eleitoral",
                    email="smithmichael_ap@hotmail.com",
                    senha_hash=hash_senha("secret"),
                    papel=Papel.MESA.value,
                )
            )
        db.commit()

        resultado = importar_csv(db, eleicao.id, CSV_EXEMPLO.encode())
        print(f"Eleição: {eleicao.nome} ({eleicao.id})")
        print(f"Eleitores importados: {resultado}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
