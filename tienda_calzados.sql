-- Base de datos: tienda_calzados
-- Proyecto Integrador - Programacion III

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `tienda_calzados` DEFAULT CHARACTER SET utf8mb4;
USE `tienda_calzados`;

-- Tabla usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Usuario admin: email=admin@nike.com / password=admin123
-- (hash SHA-256 de "admin123")
INSERT INTO `usuarios` (`nombre`, `email`, `password_hash`, `rol`) VALUES
('Administrador Nike', 'admin@nike.com', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'administrador');

-- Tabla contacto_leads
CREATE TABLE IF NOT EXISTS `contacto_leads` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `telefono` varchar(50) DEFAULT NULL,
  `mensaje` text NOT NULL,
  `estado` varchar(20) DEFAULT 'nuevo',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla productos
CREATE TABLE IF NOT EXISTS `productos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `marca` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT '',
  `precio` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `imagen_url` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `productos` (`nombre`, `marca`, `descripcion`, `precio`, `stock`, `imagen_url`) VALUES
('Nike Air Max 90', 'Nike', 'Amortiguación clásica y diseño urbano legendario.', 149990.00, 5, 'assets/imagenes/air-max.webp'),
('Air Jordan 1 Retro', 'Nike', 'Estilo icónico de las canchas adaptado al día a día.', 185000.00, 2, 'assets/imagenes/jordan-1.webp'),
('Nike Pegasus 40', 'Nike', 'Calzado de running de alto rendimiento con espuma React.', 129990.00, 8, 'assets/imagenes/pegasus.webp');

COMMIT;
