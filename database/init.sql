-- Script de inicialización de base de datos para BoviTrack
-- Crea la base de datos y las tablas necesarias

CREATE DATABASE bovitrack;

\c bovitrack;

-- Tabla de fincas
CREATE TABLE farms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de animales
CREATE TABLE animals (
    id SERIAL PRIMARY KEY,
    earring_code VARCHAR(50) UNIQUE NOT NULL,
    breed VARCHAR(100) NOT NULL,
    birth_date DATE,
    farm_id INTEGER REFERENCES farms(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de visitas veterinarias
CREATE TABLE veterinary_visits (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER REFERENCES animals(id) ON DELETE CASCADE,
    visit_date DATE NOT NULL,
    observations TEXT,
    weight_kg DECIMAL(5,2),
    health_status VARCHAR(50) CHECK (health_status IN ('excelente', 'bueno', 'regular', 'malo', 'critico')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar el rendimiento
CREATE INDEX idx_animals_farm_id ON animals(farm_id);
CREATE INDEX idx_veterinary_visits_animal_id ON veterinary_visits(animal_id);
CREATE INDEX idx_veterinary_visits_visit_date ON veterinary_visits(visit_date);

-- Datos de ejemplo para desarrollo
INSERT INTO farms (name, location) VALUES 
('Finca La Esperanza', 'Valle del Cauca, Colombia'),
('Hacienda San José', 'Antioquia, Colombia');

INSERT INTO animals (earring_code, breed, birth_date, farm_id) VALUES
('BOV-001', 'Angus', '2022-03-15', 1),
('BOV-002', 'Brahman', '2021-11-20', 1),
('BOV-003', 'Holstein', '2023-01-10', 2);

INSERT INTO veterinary_visits (animal_id, visit_date, observations, weight_kg, health_status) VALUES
(1, '2024-01-15', 'Control rutinario, buen estado', 450.50, 'bueno'),
(2, '2024-01-20', 'Vacunación aplicada', 520.75, 'excelente'),
(1, '2024-02-10', 'Control de peso', 470.25, 'bueno');
