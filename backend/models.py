from sqlalchemy import Column, Integer, String, Float
from database import Base

class Usuario(Base):
    __tablename__ = "usuarios"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    rol = Column(String)

class ContactoLead(Base):
    __tablename__ = "contacto_leads"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String)
    correo = Column(String)
    telefono = Column(String, nullable=True)
    mensaje = Column(String)
    estado = Column(String, default="nuevo")

class Producto(Base):
    __tablename__ = "productos"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String)
    marca = Column(String)
    descripcion = Column(String)
    precio = Column(Float)
    imagen_url = Column(String)
    stock = Column(Integer, default=0)
