import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalFarms: 0,
    totalAnimals: 0,
    totalVisits: 0,
    recentVisits: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [farmsRes, animalsRes, visitsRes, recentVisitsRes] = await Promise.all([
        axios.get(`${API_URL}/farms`),
        axios.get(`${API_URL}/animals`),
        axios.get(`${API_URL}/visits`),
        axios.get(`${API_URL}/visits/recent?limit=5`)
      ]);

      setStats({
        totalFarms: farmsRes.data.count || 0,
        totalAnimals: animalsRes.data.count || 0,
        totalVisits: visitsRes.data.count || 0,
        recentVisits: recentVisitsRes.data.data || []
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setLoading(false);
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

  return (
    <Container className="mt-4">
      <h1 className="mb-4">Dashboard - BoviTrack</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Estadísticas principales */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Fincas</Card.Title>
              <h2 className="text-primary">{stats.totalFarms}</h2>
              <Card.Text className="text-muted">Total registradas</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Animales</Card.Title>
              <h2 className="text-success">{stats.totalAnimals}</h2>
              <Card.Text className="text-muted">Total registrados</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Visitas</Card.Title>
              <h2 className="text-info">{stats.totalVisits}</h2>
              <Card.Text className="text-muted">Total realizadas</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Visitas recientes */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Visitas Veterinarias Recientes</h5>
            </Card.Header>
            <Card.Body>
              {stats.recentVisits.length === 0 ? (
                <p className="text-muted text-center">No hay visitas registradas</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Animal</th>
                        <th>Raza</th>
                        <th>Finca</th>
                        <th>Peso (kg)</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentVisits.map((visit) => (
                        <tr key={visit.id}>
                          <td>{new Date(visit.visit_date).toLocaleDateString()}</td>
                          <td>{visit.earring_code}</td>
                          <td>{visit.breed}</td>
                          <td>{visit.farm_name}</td>
                          <td>{visit.weight_kg ? `${visit.weight_kg} kg` : 'N/A'}</td>
                          <td>
                            <span className={`badge bg-${getHealthStatusColor(visit.health_status)}`}>
                              {visit.health_status || 'N/A'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Información adicional */}
      <Row className="mt-4">
        <Col>
          <Card bg="light">
            <Card.Body>
              <Card.Title>Bienvenido a BoviTrack</Card.Title>
              <Card.Text>
                Sistema de gestión veterinaria para el control y seguimiento de ganado bovino.
                Utiliza el menú de navegación para acceder a las diferentes secciones.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

// Helper function para determinar el color del badge según el estado de salud
function getHealthStatusColor(status) {
  switch (status) {
    case 'excelente':
      return 'success';
    case 'bueno':
      return 'info';
    case 'regular':
      return 'warning';
    case 'enfermo':
      return 'danger';
    case 'critico':
      return 'dark';
    default:
      return 'secondary';
  }
}

export default Dashboard;

