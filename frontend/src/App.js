import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import Editor from './Editor';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'animate.css';

export default function App() {
  const path = window.location.pathname.slice(1);
  const docId = path || null;

  const [username, setUsername] = useState('');
  const [nameSubmitted, setNameSubmitted] = useState(false);

  const handleSubmitName = (e) => {
    e.preventDefault();
    if (username.trim()) setNameSubmitted(true);
  };

  const [existingDocId, setExistingDocId] = useState('');

  const openExistingDoc = () => {
    if (!existingDocId.trim()) return;
    window.location.pathname = `/${existingDocId.trim()}`;
  };

  return (
    <div className="min-vh-100">
      {!docId ? (
        <div className="hero-section">
          <Container className="py-5">
            <Row className="justify-content-center align-items-center min-vh-100">
              <Col xs={12} lg={8} className="text-center">
                <div className="hero-content animate-fade-in-up">
                  <h1 className="display-4 fw-bold text-white mb-4">
                    Real-time Collaborative
                    <span className="d-block gradient-text">Document Editor</span>
                  </h1>
                  <p className="lead text-white-50 mb-5 fs-5">
                    Create, edit, and collaborate on documents in real-time with your team. 
                    No registration required - just start writing!
                  </p>
                  
                  <div className="feature-grid mb-5">
                    <Row className="g-4">
                      <Col md={4}>
                        <div className="feature-item text-white">
                          <i className="fas fa-users fa-2x mb-3 text-primary"></i>
                          <h5>Real-time Collaboration</h5>
                          <p className="small">See changes as they happen</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="feature-item text-white">
                          <i className="fas fa-save fa-2x mb-3 text-success"></i>
                          <h5>Auto-save</h5>
                          <p className="small">Never lose your work</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="feature-item text-white">
                          <i className="fas fa-mobile-alt fa-2x mb-3 text-info"></i>
                          <h5>Mobile Friendly</h5>
                          <p className="small">Works on any device</p>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  <div className="action-buttons">
                    <Button
                      variant="primary"
                      size="lg"
                      className="me-3 mb-3 px-5 py-3 rounded-pill fw-semibold"
                      onClick={() => {
                        const id = Math.random().toString(36).slice(2, 10);
                        window.location.pathname = `/${id}`;
                      }}
                    >
                      <i className="fas fa-plus-circle me-2"></i>
                      Create New Document
                    </Button>
                    
                    <div className="divider text-white-50 my-4">or</div>
                    
                    <Card className="modern-card mx-auto" style={{ maxWidth: '500px' }}>
                      <Card.Body className="p-4">
                        <h5 className="text-center mb-4 text-dark">
                          <i className="fas fa-folder-open me-2 text-primary"></i>
                          Open Existing Document
                        </h5>
                        <Form
                          onSubmit={(e) => {
                            e.preventDefault();
                            openExistingDoc();
                          }}
                          className="d-flex gap-2"
                        >
                          <Form.Control
                            type="text"
                            placeholder="Enter Document ID"
                            value={existingDocId}
                            onChange={(e) => setExistingDocId(e.target.value)}
                            className="border-0 bg-light rounded-pill px-4"
                            style={{ height: '50px' }}
                          />
                          <Button 
                            variant="success" 
                            type="submit"
                            className="rounded-pill px-4"
                            style={{ height: '50px' }}
                          >
                            <i className="fas fa-arrow-right"></i>
                          </Button>
                        </Form>
                      </Card.Body>
                    </Card>
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </div>
      ) : !nameSubmitted ? (
        <div className="min-vh-100 d-flex align-items-center">
          <Container>
            <Row className="justify-content-center">
              <Col xs={12} md={6} lg={4}>
                <Card className="modern-card animate-fade-in-up">
                  <Card.Body className="p-5 text-center">
                    <div className="mb-4">
                      <i className="fas fa-user-circle fa-4x text-primary mb-3"></i>
                      <h4 className="text-dark mb-3">Welcome to the Editor</h4>
                      <p className="text-muted">Please enter your name to start collaborating</p>
                    </div>
                    
                    <Form onSubmit={handleSubmitName}>
                      <Form.Control
                        type="text"
                        placeholder="Your Name"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="border-0 bg-light rounded-pill px-4 py-3 mb-4 text-center"
                        style={{ fontSize: '16px' }}
                        autoFocus
                      />
                      <Button 
                        type="submit" 
                        variant="primary"
                        className="w-100 rounded-pill py-3 fw-semibold"
                        disabled={!username.trim()}
                      >
                        <i className="fas fa-arrow-right me-2"></i>
                        Enter Document
                      </Button>
                    </Form>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </div>
      ) : (
        <Editor docId={docId} username={username} />
      )}
    </div>
  );
}
