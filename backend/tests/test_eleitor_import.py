from app.models.eleitor import Eleitor
from app.services.eleitor_import_service import importar_csv


def test_import_csv_eleitores(db_session, eleicao_aberta):
    count = db_session.query(Eleitor).filter_by(eleicao_id=eleicao_aberta.id).count()
    assert count == 2


def test_import_cpf_duplicado(db_session, eleicao_aberta):
    csv_duplicado = "Silva Repetido,04576213268,15032008,3º A,2024001\n"
    resultado = importar_csv(db_session, eleicao_aberta.id, csv_duplicado.encode())
    assert resultado["criados"] == 0
    assert resultado["ignorados"] == 1

    count = db_session.query(Eleitor).filter_by(eleicao_id=eleicao_aberta.id).count()
    assert count == 2
