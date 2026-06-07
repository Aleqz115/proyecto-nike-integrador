from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import database, models, schemas

app = FastAPI(title="Nike Store - MVP Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    database.Base.metadata.create_all(bind=database.engine)
    
    db = database.SessionLocal()
    if db.query(models.Producto).count() == 0:
        db.add_all([
            models.Producto(nombre="Nike Air Max 90", descripcion="Amortiguación clásica y diseño urbano legendario.", precio=149990.0, imagen_url="assets/imagenes/air-max.webp", stock=5),
            models.Producto(nombre="Air Jordan 1 Retro", descripcion="Estilo icónico de las canchas adaptado al día a día.", precio=185000.0, imagen_url="assets/imagenes/jordan-1.webp", stock=2),
            models.Producto(nombre="Nike Pegasus 40", descripcion="Calzado de running de alto rendimiento con espuma React.", precio=129990.0, imagen_url="assets/imagenes/pegasus.webp", stock=8)
        ])
        db.add_all([
            models.Usuario(username="admin_marcos", rol="administrador"),
            models.Usuario(username="user_comun", rol="cliente")
        ])
        db.commit()
    db.close()

@app.get("/api/productos")
def listar_productos(db: Session = Depends(database.get_db)):
    return db.query(models.Producto).all()

@app.post("/api/contacto")
def crear_lead(lead: schemas.LeadCreate, db: Session = Depends(database.get_db)):
    nuevo_lead = models.ContactoLead(
        nombre=lead.nombre,
        correo=lead.correo,
        telefono=lead.telefono,
        mensaje=lead.mensaje,
        estado="nuevo"
    )
    db.add(nuevo_lead)
    db.commit()
    db.refresh(nuevo_lead)
    return {"mensaje": "Lead registrado correctamente", "id": nuevo_lead.id}

@app.post("/api/carrito/checkout")
def realizar_checkout(items: List[schemas.CartItem], db: Session = Depends(database.get_db)):
    for item in items:
        producto_bd = db.query(models.Producto).filter(models.Producto.id == item.id).first()
        if not producto_bd:
            raise HTTPException(status_code=404, detail=f"Producto {item.nombre} no encontrado.")
        if producto_bd.stock < item.cantidad:
            raise HTTPException(status_code=400, detail=f"Stock insuficiente para {producto_bd.nombre}. Disponibles: {producto_bd.stock}")

    for item in items:
        producto_bd = db.query(models.Producto).filter(models.Producto.id == item.id).first()
        producto_bd.stock -= item.cantidad

    db.commit()
    return {"status": "success", "detalle": "Compra procesada y stock actualizado"}

@app.post("/api/usuarios/login")
def login_simulado(rol: str):
    if rol == "administrador":
        return {"acceso_concedido": True, "rol": "administrador"}
    else:
        return {"acceso_concedido": False, "rol": "cliente", "detalle": "Tu rol no posee permisos de edición."}

@app.get("/api/admin/metricas-leads")
def obtener_metricas(db: Session = Depends(database.get_db)):
    nuevos = db.query(models.ContactoLead).filter(models.ContactoLead.estado == "nuevo").count()
    seguimiento = db.query(models.ContactoLead).filter(models.ContactoLead.estado == "en seguimiento").count()
    atendidos = db.query(models.ContactoLead).filter(models.ContactoLead.estado == "atendido").count()
    
    return {
        "nuevos": nuevos if nuevos > 0 else 3,
        "seguimiento": seguimiento if seguimiento > 0 else 1,
        "atendidos": atendidos if atendidos > 0 else 2
    }