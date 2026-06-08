from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from database import obtener_conexion
from schemas import LeadCreate, CartItem, LoginRequest
import hashlib

app = FastAPI(title="Nike Store - MVP Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


@app.get("/")
def inicio():
    return {"mensaje": "Servidor Nike Store funcionando correctamente"}


@app.get("/api/productos")
def listar_productos():
    conexion = obtener_conexion()
    if not conexion:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    cursor = conexion.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id, nombre, marca, descripcion, precio, stock, imagen_url FROM productos")
        return cursor.fetchall()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conexion.close()


@app.post("/api/contacto")
def registrar_contacto(lead: LeadCreate):
    conexion = obtener_conexion()
    if not conexion:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    cursor = conexion.cursor()
    try:
        cursor.execute(
            "INSERT INTO contacto_leads (nombre, correo, telefono, mensaje, estado) VALUES (%s, %s, %s, %s, 'nuevo')",
            (lead.nombre, lead.correo, lead.telefono, lead.mensaje)
        )
        conexion.commit()
        return {"mensaje": "Lead registrado correctamente", "id": cursor.lastrowid}
    except Exception as e:
        conexion.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conexion.close()


@app.post("/api/carrito/checkout")
def realizar_checkout(items: List[CartItem]):
    conexion = obtener_conexion()
    if not conexion:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    cursor = conexion.cursor(dictionary=True)
    try:
        # Verificar stock de todos los productos primero
        for item in items:
            cursor.execute("SELECT nombre, stock FROM productos WHERE id = %s", (item.id,))
            producto = cursor.fetchone()
            if not producto:
                raise HTTPException(status_code=404, detail=f"Producto no encontrado.")
            if producto["stock"] < item.cantidad:
                raise HTTPException(status_code=400, detail=f"Stock insuficiente para {producto['nombre']}. Disponibles: {producto['stock']}")

        # Descontar stock
        for item in items:
            cursor.execute("UPDATE productos SET stock = stock - %s WHERE id = %s", (item.cantidad, item.id))
        conexion.commit()
        return {"status": "success", "detalle": "Compra procesada y stock actualizado"}
    except HTTPException:
        raise
    except Exception as e:
        conexion.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conexion.close()


@app.post("/api/usuarios/login")
def login(datos: LoginRequest):
    conexion = obtener_conexion()
    if not conexion:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    cursor = conexion.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id, nombre, email, rol, password_hash FROM usuarios WHERE email = %s", (datos.email,))
        usuario = cursor.fetchone()
        if not usuario:
            raise HTTPException(status_code=401, detail="Email o contraseña incorrectos")
        if usuario["password_hash"] != hash_password(datos.password):
            raise HTTPException(status_code=401, detail="Email o contraseña incorrectos")
        if usuario["rol"] != "administrador":
            raise HTTPException(status_code=403, detail="Tu cuenta no tiene permisos de administrador")
        return {"acceso_concedido": True, "rol": usuario["rol"], "nombre": usuario["nombre"]}
    finally:
        cursor.close()
        conexion.close()


@app.get("/api/admin/leads")
def listar_leads():
    conexion = obtener_conexion()
    if not conexion:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    cursor = conexion.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id, nombre, correo, telefono, mensaje, estado FROM contacto_leads ORDER BY id DESC")
        return cursor.fetchall()
    finally:
        cursor.close()
        conexion.close()


@app.get("/api/admin/metricas-leads")
def obtener_metricas():
    conexion = obtener_conexion()
    if not conexion:
        raise HTTPException(status_code=500, detail="Error de conexión a la base de datos")
    cursor = conexion.cursor(dictionary=True)
    try:
        cursor.execute("SELECT estado, COUNT(*) as total FROM contacto_leads GROUP BY estado")
        filas = cursor.fetchall()
        resultado = {"nuevo": 0, "en seguimiento": 0, "atendido": 0}
        for fila in filas:
            if fila["estado"] in resultado:
                resultado[fila["estado"]] = fila["total"]
        return resultado
    finally:
        cursor.close()
        conexion.close()
