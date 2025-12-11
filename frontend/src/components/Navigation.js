import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

function Navigation() {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };
  
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/">
          <img
            src="/logo.png"
            width="30"
            height="30"
            className="d-inline-block align-top me-2"
            alt="BoviTrack Logo"
          />
          BoviTrack
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/dashboard" className={isActive('/dashboard')}>
              Dashboard
            </Nav.Link>
            <Nav.Link as={Link} to="/farms" className={isActive('/farms')}>
              Fincas
            </Nav.Link>
            <Nav.Link as={Link} to="/animals" className={isActive('/animals')}>
              Animales
            </Nav.Link>
            <Nav.Link as={Link} to="/visits" className={isActive('/visits')}>
              Visitas
            </Nav.Link>
          </Nav>
          <Nav>
            <Nav.Link href="#logout">Cerrar Sesión</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Navigation;
