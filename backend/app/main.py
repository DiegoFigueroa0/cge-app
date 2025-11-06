from fastapi import FastAPI
from .database import Base, engine
from .routers import clientes, medidores, lecturas, boletas

Base.metadata.create_all(bind=engine)  # En prod usar Alembic

app = FastAPI(title="CGE Backend")

app.include_router(clientes.router)
app.include_router(medidores.router)
app.include_router(lecturas.router)
app.include_router(boletas.router)

@app.get("/health")
def health():
    return {"status": "ok"}
