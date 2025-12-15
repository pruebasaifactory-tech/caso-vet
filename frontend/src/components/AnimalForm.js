import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import axios from 'axios';

function AnimalForm({ animal = null, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    earring_code: '',
    breed: '',
    birth_date: '',
    farm_id: ''
  });
  const [farms, setFarms] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    if (animal) {
      setFormData({
        earring_code: animal.earring_code || '',
        breed: animal.breed || '',
        birth_date: animal.birth_date ? animal.birth_date.split('T')[0] : '',
        farm_id: animal.farm_id || ''
      });
    }
    fetchFarms();
  }, [animal]);
  
  const fetchFarms = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
      const response = await axios.get(`${API_URL}/farms`);
      setFarms(response.data.data || response.data);
    } catch (error) {
      console.error('Error fetching farms:', error);
    }
  };
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.earring_code.trim()) {
      newErrors.earring_code = 'El código de arete es requerido';
    }
    
    if (!formData.breed.trim()) {
      newErrors.breed = 'La raza es requerida';
    }
    
    if (!formData.birth_date) {
      newErrors.birth_date = 'La fecha de nacimiento es requerida';
    } else {
      const birthDate = new Date(formData.birth_date);
      const today = new Date();
      if (birthDate > today) {
        newErrors.birth_date = 'La fecha no puede ser futura';
      }
    }
    
    if (!formData.farm_id) {
      newErrors.farm_id = 'Debe seleccionar una finca';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
      const url = animal 
        ? `${API_URL}/animals/${animal.id}`
        : `${API_URL}/animals`;
      
      const method = animal ? 'put' : 'post';
      
      const response = await axios[method](url, formData);
      
      if (onSave) {
        onSave(response.data);
      }
    } catch (error) {
      console.error('Error saving animal:', error);
      setErrors({
        submit: error.response?.data?.message || 'Error al guardar el animal'
      });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Form onSubmit={handleSubmit}>
      {errors.submit && (
        <Alert variant="danger" dismissible onClose={() => setErrors({...errors, submit: ''})}>
          {errors.submit}
        </Alert>
      )}
      
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Código de Arete *</Form.Label>
            <Form.Control
              type="text"
              name="earring_code"
              value={formData.earring_code}
              onChange={handleChange}
              isInvalid={!!errors.earring_code}
              placeholder="Ej: BOV001"
            />
            <Form.Control.Feedback type="invalid">
              {errors.earring_code}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Raza *</Form.Label>
            <Form.Control
              type="text"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              isInvalid={!!errors.breed}
              placeholder="Ej: Angus, Brahman"
            />
            <Form.Control.Feedback type="invalid">
              {errors.breed}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>
      
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Fecha de Nacimiento *</Form.Label>
            <Form.Control
              type="date"
              name="birth_date"
              value={formData.birth_date}
              onChange={handleChange}
              isInvalid={!!errors.birth_date}
            />
            <Form.Control.Feedback type="invalid">
              {errors.birth_date}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Finca *</Form.Label>
            <Form.Select
              name="farm_id"
              value={formData.farm_id}
              onChange={handleChange}
              isInvalid={!!errors.farm_id}
            >
              <option value="">Seleccionar finca</option>
              {farms.map(farm => (
                <option key={farm.id} value={farm.id}>
                  {farm.name} - {farm.location}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.farm_id}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>
      
      <div className="d-flex justify-content-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? 'Guardando...' : (animal ? 'Actualizar' : 'Crear')}
        </Button>
      </div>
    </Form>
  );
}

export default AnimalForm;
