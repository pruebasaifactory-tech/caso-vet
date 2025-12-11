-- Script de inicialización de base de datos para BoviTrack
-- Crea las tablas necesarias para el sistema de gestión veterinaria

-- Tabla de fincas (farms)
CREATE TABLE IF NOT EXISTS farms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de animales (animals)
CREATE TABLE IF NOT EXISTS animals (
    id SERIAL PRIMARY KEY,
    earring_code VARCHAR(50) UNIQUE NOT NULL,
    breed VARCHAR(100) NOT NULL,
    birth_date DATE,
    farm_id INTEGER REFERENCES farms(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de visitas veterinarias (veterinary_visits)
CREATE TABLE IF NOT EXISTS veterinary_visits (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER REFERENCES animals(id) ON DELETE CASCADE,
    visit_date DATE NOT NULL,
    observations TEXT,
    weight_kg DECIMAL(5,2),
    health_status VARCHAR(50) CHECK (health_status IN ('excelente', 'bueno', 'regular', 'enfermo', 'critico')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_animals_farm_id ON animals(farm_id);
CREATE INDEX IF NOT EXISTS idx_animals_earring_code ON animals(earring_code);
CREATE INDEX IF NOT EXISTS idx_visits_animal_id ON veterinary_visits(animal_id);
CREATE INDEX IF NOT EXISTS idx_visits_visit_date ON veterinary_visits(visit_date);

-- Datos de ejemplo para desarrollo
INSERT INTO farms (name, location) VALUES
    ('Finca La Esperanza', 'Valle del Cauca, Colombia'),
    ('Hacienda San José', 'Antioquia, Colombia'),
    ('Rancho Los Álamos', 'Guanacaste, Costa Rica')
ON CONFLICT DO NOTHING;

INSERT INTO animals (earring_code, breed, birth_date, farm_id) VALUES
    ('BOV-001', 'Angus', '2022-03-15', 1),
    ('BOV-002', 'Brahman', '2021-11-20', 1),
    ('BOV-003', 'Holstein', '2023-01-10', 2),
    ('BOV-004', 'Hereford', '2020-05-30', 3)
ON CONFLICT DO NOTHING;

INSERT INTO veterinary_visits (animal_id, visit_date, observations, weight_kg, health_status) VALUES
    (1, '2023-10-01', 'Control rutinario, buen estado general', 450.50, 'bueno'),
    (1, '2023-11-15', 'Vacunación anual aplicada', 465.75, 'excelente'),
    (2, '2023-10-05', 'Ligera cojera en pata trasera izquierda', 520.00, 'regular'),
    (3, '2023-09-20', 'Primer control post-destete', 180.25, 'bueno')
ON CONFLICT DO NOTHING;
