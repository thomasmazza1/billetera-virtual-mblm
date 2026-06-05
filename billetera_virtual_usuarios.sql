-- phpMyAdmin SQL Dump
-- version 5.1.0
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 05-06-2026 a las 20:34:14
-- Versión del servidor: 10.4.18-MariaDB
-- Versión de PHP: 7.3.27

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `billetera_virtual`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('usuario','admin') NOT NULL DEFAULT 'usuario',
  `saldo` decimal(15,2) NOT NULL DEFAULT 1000.00,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `username`, `email`, `password_hash`, `rol`, `saldo`, `creado_en`) VALUES
(1, 'ana', 'ana@test.com', '$2a$12$NnmYUR1DS6dkBdxnfi5O2ukO0kC2ZOreYG0SAq6qicBDHcGE4mD0.', 'usuario', '950.00', '2026-06-05 17:01:44'),
(2, 'bruno', 'bruno@test.com', '$2a$12$PbYlnwhZIDvb3cdYM4ayn./dPpTTxUj4W/JBsIUDvjEOM1h0zNCKC', 'usuario', '1050.00', '2026-06-05 17:02:53'),
(3, 'lio', 'lio@gmail.com', '$2a$12$VkPYwI9kk1onYS/X4v2DoeOwN0kMu7LN2ocVyeVOvW23sHNaPokwq', 'usuario', '2000.00', '2026-06-05 18:25:53'),
(4, 'nico', 'nico@gmail.com', '$2a$12$CDIcZ5UEb6b8g8woBcJOFO2sThIETcUA59L36785y.KBL4MCS2qzq', 'usuario', '0.00', '2026-06-05 18:31:15');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
