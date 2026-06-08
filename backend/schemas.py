from pydantic import BaseModel
from typing import Optional

class LeadCreate(BaseModel):
    nombre: str
    correo: str
    telefono: Optional[str] = None
    mensaje: str

class CartItem(BaseModel):
    id: int
    nombre: str
    precio: float
    cantidad: int

class LoginRequest(BaseModel):
    email: str
    password: str
