import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

function Visits() {
  const [visits, setVisits] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);
  const [formData, setFormData] = useState({
    animal_id: '',
    visit_date: '',
    observations: '',
    weight_kg: '',
    health_status: ''
  });

  useEffect(() => {
    fetchVisits();
    fetchAnimals();
  }, []);

  const fetchVisits = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/visits`);
      setVisits(response.data.data || []);
    } catch (err) {
      console.error('Error fetching visits:', err);
      setError('Error al cargar las visitas');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnimals = async () => {
    try {
      const response = await axios.get(`${API_URL}/animals`);
      setAnimals(response.data.data || []);
    } catch (err) {
      console.error('Error fetching animals:', err);
    }
  };

  const handleShowModal = (visit = null) => {
    if (visit) {
      setEditingVisit(visit);
      setFormData({
        animal_id: visit.animal_id,
        visit_date: visit.visit_date.split('T')[0],
        observations: visit.observations || '',
        weight_kg: visit.weight_kg || '',
        health_status: visit.health_status || ''
      });
    } else {
      setEditingVisit(null);
      setFormData({
        animal_id: '',
        visit_date: new Date().toISOString().split('T')[0],
        observations: '',
        weight_kg: '',
        health_status: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVisit(null);
    setFormData({
      animal_id: '',
      visit_date: '',
      observations: '',
      weight_kg: '',
      health_status: ''
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        animal_id: parseInt(formData.animal_id)
      };

      if (editingVisit) {
        await axios.put(`${API_URL}/visits/${editingVisit.id}`, submitData);
      } else {
        await axios.post(`${API_URL}/visits`, submitData);
      }
      handleCloseModal();
      fetchVisits();
    } catch (err) {
      console.error('Error saving visit:', err);
      setError(err.response?.data?.message || 'Error al guardar la visita');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar esta visita?')) {
      try {
        await axios.delete(`${API_URL}/visits/${id}`);
        fetchVisits();
      } catch (err) {
        console.error('Error deleting visit:', err);
        setError(err.response?.data?.message || 'Error al eliminar la visita');
      }
    }
  };

  const getHealthStatusBadge = (status) => {
    const colors = {
      'excelente': 'success',
      'bueno': 'info',
      'regular': 'warning',
      'enfermo': 'danger',
      'critico': 'dark'
    };
    return colors[status] || 'secondary';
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
          <h1>Visitas Veterinarias</h1>
        </Col>
        <Col className="text-end">
          <Button variant="primary" onClick={() => handleShowModal()}>
            + Nueva Visita
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}

      <Card>
        <Card.Body>
          {visits.length === 0 ? (
            <p className="text-center text-muted">No hay visitas registradas</p>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Animal</th>
                  <th>Raza</th>
                  <th>Finca</th>
                  <th>Peso (kg)</th>
                  <th>Estado</th>
                  <th>Observaciones</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visits.map((visit) => (
                  <tr key={visit.id}>
                    <td>{new Date(visit.visit_date).toLocaleDateString()}</td>
                    <td><strong>{visit.earring_code}</strong></td>
                    <td>{visit.breed}</td>
                    <td>{visit.farm_name}</td>
                    <td>{visit.weight_kg ? `${visit.weight_kg} kg` : 'N/A'}</td>
                    <td>
                      <span className={`badge bg-${getHealthStatusBadge(visit.health_status)}`}>
                        {visit.health_status || 'N/A'}
                      </span>
                    </td>
                    <td>
                      {visit.observations ? 
                        (visit.observations.length > 50 ? 
                          `${visit.observations.substring(0, 50)}...` : 
                          visit.observations) 
                        : 'Sin observaciones'}
                    </td>
                    <td>
                      <Button 
                        variant="warning" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleShowModal(visit)}
                      >
                        Editar
                      </Button>
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => handleDelete(visit.id)}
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

      {/* Modal para crear/editar visita */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingVisit ? 'Editar Visita' : 'Nueva Visita'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Animal *</Form.Label>
              <Form.Select
                name="animal_id"
                value={formData.animal_id}
                onChange={handleChange}
                required
              >
                <option value="">Seleccionar animal</option>
                {animals.map(animal => (
                  <option key={animal.id} value={animal.id}>
                    {animal.earring_code} - {animal.breed} ({animal.farm_name})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Fecha de Visita *</Form.Label>
              <Form.Control
                type="date"
                name="visit_date"
                value={formData.visit_date}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Peso (kg)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    name="weight_kg"
                    value={formData.weight_kg}
                    onChange={handleChange}
                    placeholder="Ej: 450.50"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Estado de Salud</Form.Label>
                  <Form.Select
                    name="health_status"
                    value={formData.health_status}
                    onChange={handleChange}
                  >
                    <option value="">Seleccionar estado</option>
                    <option value="excelente">Excelente</option>
                    <option value="bueno">Bueno</option>
                    <option value="regular">Regular</option>
                    <option value="enfermo">Enfermo</option>
                    <option value="critico">Crítico</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Observaciones</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="observations"
                value={formData.observations}
                onChange={handleChange}
                placeholder="Detalles de la visita, diagnóstico, tratamiento..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingVisit ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default Visits;

