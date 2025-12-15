import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AnimalForm from '../components/AnimalForm';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

function Animals() {
  const navigate = useNavigate();
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);

  useEffect(() => {
    fetchAnimals();
  }, []);

  const fetchAnimals = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/animals/with-visits`);
      setAnimals(response.data.data || []);
    } catch (err) {
      console.error('Error fetching animals:', err);
      setError('Error al cargar los animales');
    } finally {
      setLoading(false);
    }
  };

  const handleShowModal = (animal = null) => {
    setEditingAnimal(animal);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAnimal(null);
  };

  const handleSave = () => {
    handleCloseModal();
    fetchAnimals();
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este animal?')) {
      try {
        await axios.delete(`${API_URL}/animals/${id}`);
        fetchAnimals();
      } catch (err) {
        console.error('Error deleting animal:', err);
        setError(err.response?.data?.message || 'Error al eliminar el animal');
      }
    }
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return 'N/A';
    const birth = new Date(birthDate);
    const today = new Date();
    const ageInMonths = (today.getFullYear() - birth.getFullYear()) * 12 + 
                        (today.getMonth() - birth.getMonth());
    
    if (ageInMonths < 12) {
      return `${ageInMonths} meses`;
    }
    const years = Math.floor(ageInMonths / 12);
    const months = ageInMonths % 12;
    return `${years} año${years > 1 ? 's' : ''}${months > 0 ? ` ${months} mes${months > 1 ? 'es' : ''}` : ''}`;
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h1>Gestión de Animales</h1>
        </Col>
        <Col className="text-end">
          <Button variant="primary" onClick={() => handleShowModal()}>
            + Nuevo Animal
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}

      <Card>
        <Card.Body>
          {animals.length === 0 ? (
            <p className="text-center text-muted">No hay animales registrados</p>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Código Arete</th>
                  <th>Raza</th>
                  <th>Edad</th>
                  <th>Finca</th>
                  <th>Ubicación</th>
                  <th>Visitas</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {animals.map((animal) => (
                  <tr key={animal.id}>
                    <td><strong>{animal.earring_code}</strong></td>
                    <td>{animal.breed}</td>
                    <td>{calculateAge(animal.birth_date)}</td>
                    <td>{animal.farm_name}</td>
                    <td>{animal.farm_location}</td>
                    <td>
                      <span className="badge bg-success">{animal.visit_count || 0}</span>
                    </td>
                    <td>
                      <Button 
                        variant="info" 
                        size="sm" 
                        className="me-2"
                        onClick={() => navigate(`/animals/${animal.id}`)}
                      >
                        📊 Ver Detalle
                      </Button>
                      <Button 
                        variant="warning" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleShowModal(animal)}
                      >
                        Editar
                      </Button>
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => handleDelete(animal.id)}
                      >
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Modal para crear/editar animal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingAnimal ? 'Editar Animal' : 'Nuevo Animal'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <AnimalForm 
            animal={editingAnimal}
            onSave={handleSave}
            onCancel={handleCloseModal}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default Animals;

