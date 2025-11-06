from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/api/medidores", tags=["Medidores"])

@router.post("", response_model=schemas.MedidorOut)
def create_medidor(payload: schemas.MedidorCreate, db: Session = Depends(get_db)):
    if db.query(models.Medidor).filter_by(codigo_medidor=payload.codigo_medidor).first():
        raise HTTPException(409, "Código de medidor ya existe")
    if not db.get(models.Cliente, payload.id_cliente):
        raise HTTPException(404, "Cliente no existe")
    obj = models.Medidor(**payload.model_dump())
    db.add(obj); db.commit(); db.refresh(obj)
    return obj

@router.get("", response_model=list[schemas.MedidorOut])
def list_medidores(db: Session = Depends(get_db)):
    return db.query(models.Medidor).all()
