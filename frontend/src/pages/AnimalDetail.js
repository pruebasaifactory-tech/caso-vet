import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

function AnimalDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnimalData();
  }, [id]);

  const fetchAnimalData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [animalRes, visitsRes] = await Promise.all([
        axios.get(`${API_URL}/animals/${id}`),
        axios.get(`${API_URL}/visits/animal/${id}`)
      ]);

      setAnimal(animalRes.data.data || animalRes.data);
      setVisits(visitsRes.data.data || visitsRes.data);
    } catch (err) {
      console.error('Error fetching animal data:', err);
      setError('Error al cargar la información del animal');
    } finally {
      setLoading(false);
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

  const getHealthStatusColor = (status) => {
    const colors = {
      'excelente': 'success',
      'bueno': 'info',
      'regular': 'warning',
      'enfermo': 'danger',
      'critico': 'dark'
    };
    return colors[status] || 'secondary';
  };

  const getWeightChartData = () => {
    const sortedVisits = [...visits].sort((a, b) => 
      new Date(a.visit_date) - new Date(b.visit_date)
    );

    return {
      labels: sortedVisits.map(v => new Date(v.visit_date).toLocaleDateString('es-ES')),
      datasets: [
        {
          label: 'Peso (kg)',
          data: sortedVisits.map(v => v.weight_kg),
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.3
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Evolución del Peso'
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: 'Peso (kg)'
        }
      }
    }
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

  if (error || !animal) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          {error || 'Animal no encontrado'}
        </Alert>
        <Button variant="primary" onClick={() => navigate('/animals')}>
          Volver a Animales
        </Button>
      </Container>
    );
  }

  const latestVisit = visits.length > 0 ? visits[0] : null;
  const weightChange = visits.length >= 2 ? 
    (visits[0].weight_kg - visits[1].weight_kg).toFixed(2) : null;

  return (
    <Container className="mt-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <Button 
            variant="outline-primary" 
            onClick={() => navigate('/animals')}
            className="mb-3"
          >
            ← Volver a Animales
          </Button>
          <h1 className="mb-0">
            <span className="text-primary">🐮</span> {animal.earring_code}
          </h1>
          <p className="text-muted">Trazabilidad Completa del Animal</p>
        </Col>
      </Row>

      {/* Información General */}
      <Row className="mb-4">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">📋 Información General</h5>
            </Card.Header>
            <Card.Body>
              <Table borderless className="mb-0">
                <tbody>
                  <tr>
                    <td><strong>Código de Arete:</strong></td>
                    <td>{animal.earring_code}</td>
                  </tr>
                  <tr>
                    <td><strong>Raza:</strong></td>
                    <td>{animal.breed}</td>
                  </tr>
                  <tr>
                    <td><strong>Edad:</strong></td>
                    <td>{calculateAge(animal.birth_date)}</td>
                  </tr>
                  <tr>
                    <td><strong>Fecha de Nacimiento:</strong></td>
                    <td>{animal.birth_date ? new Date(animal.birth_date).toLocaleDateString('es-ES') : 'N/A'}</td>
                  </tr>
                  <tr>
                    <td><strong>Finca:</strong></td>
                    <td>{animal.farm_name}</td>
                  </tr>
                  <tr>
                    <td><strong>Ubicación:</strong></td>
                    <td>{animal.farm_location}</td>
                  </tr>
                  <tr>
                    <td><strong>Total de Visitas:</strong></td>
                    <td>
                      <Badge bg="primary">{visits.length}</Badge>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="h-100">
            <Card.Header>
              <h5 className="mb-0">📊 Estado Actual</h5>
            </Card.Header>
            <Card.Body>
              {latestVisit ? (
                <>
                  <div className="mb-3">
                    <h6 className="text-muted">Última Visita</h6>
                    <p className="mb-1">{new Date(latestVisit.visit_date).toLocaleDateString('es-ES', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</p>
                  </div>
                  
                  <div className="mb-3">
                    <h6 className="text-muted">Peso Actual</h6>
                    <h3 className="mb-0 text-primary">
                      {latestVisit.weight_kg ? `${latestVisit.weight_kg} kg` : 'No registrado'}
                    </h3>
                    {weightChange && (
                      <small className={weightChange > 0 ? 'text-success' : 'text-danger'}>
                        {weightChange > 0 ? '+' : ''}{weightChange} kg desde última visita
                      </small>
                    )}
                  </div>

                  <div className="mb-3">
                    <h6 className="text-muted">Estado de Salud</h6>
                    <Badge bg={getHealthStatusColor(latestVisit.health_status)} className="fs-6">
                      {latestVisit.health_status || 'No especificado'}
                    </Badge>
                  </div>

                  {latestVisit.observations && (
                    <div>
                      <h6 className="text-muted">Última Observación</h6>
                      <p className="text-secondary">{latestVisit.observations}</p>
                    </div>
                  )}
                </>
              ) : (
                <Alert variant="info" className="mb-0">
                  No hay visitas registradas para este animal
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Gráfico de Peso */}
      {visits.length > 0 && visits.some(v => v.weight_kg) && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">📈 Evolución del Peso</h5>
              </Card.Header>
              <Card.Body>
                <Line data={getWeightChartData()} options={chartOptions} />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Historial de Visitas */}
      <Row>
        <Col>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">🏥 Historial de Visitas Veterinarias</h5>
              <Badge bg="secondary">{visits.length} visitas</Badge>
            </Card.Header>
            <Card.Body>
              {visits.length === 0 ? (
                <Alert variant="info" className="mb-0">
                  No hay visitas veterinarias registradas para este animal
                </Alert>
              ) : (
                <div className="timeline">
                  {visits.map((visit, index) => (
                    <Card key={visit.id} className="mb-3 border-start border-primary border-3">
                      <Card.Body>
                        <Row>
                          <Col md={8}>
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <div>
                                <h6 className="mb-1">
                                  Visita #{visits.length - index}
                                </h6>
                                <p className="text-muted mb-0">
                                  <small>
                                    {new Date(visit.visit_date).toLocaleDateString('es-ES', {
                                      weekday: 'long',
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })}
                                  </small>
                                </p>
                              </div>
                              <Badge bg={getHealthStatusColor(visit.health_status)}>
                                {visit.health_status || 'N/A'}
                              </Badge>
                            </div>
                            
                            {visit.observations && (
                              <div className="mb-2">
                                <strong>Observaciones:</strong>
                                <p className="mb-0 text-secondary">{visit.observations}</p>
                              </div>
                            )}
                          </Col>
                          <Col md={4} className="text-end">
                            {visit.weight_kg && (
                              <div>
                                <small className="text-muted d-block">Peso</small>
                                <h4 className="text-primary mb-0">{visit.weight_kg} kg</h4>
                              </div>
                            )}
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Estadísticas Resumen */}
      {visits.length > 0 && (
        <Row className="mt-4">
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h6 className="text-muted">Peso Promedio</h6>
                <h3 className="text-primary">
                  {(visits.reduce((sum, v) => sum + (v.weight_kg || 0), 0) / visits.filter(v => v.weight_kg).length).toFixed(2)} kg
                </h3>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h6 className="text-muted">Peso Mínimo</h6>
                <h3 className="text-info">
                  {Math.min(...visits.filter(v => v.weight_kg).map(v => v.weight_kg)).toFixed(2)} kg
                </h3>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h6 className="text-muted">Peso Máximo</h6>
                <h3 className="text-success">
                  {Math.max(...visits.filter(v => v.weight_kg).map(v => v.weight_kg)).toFixed(2)} kg
                </h3>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h6 className="text-muted">Ganancia Total</h6>
                <h3 className="text-warning">
                  {visits.length >= 2 ? 
                    `+${(visits[0].weight_kg - visits[visits.length - 1].weight_kg).toFixed(2)} kg` 
                    : 'N/A'}
                </h3>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
}

export default AnimalDetail;


