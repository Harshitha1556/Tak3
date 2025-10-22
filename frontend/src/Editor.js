import React, { useEffect, useRef, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, Navbar, Nav } from 'react-bootstrap';
import ReactQuill from 'react-quill';
import { io } from 'socket.io-client';
import 'react-quill/dist/quill.snow.css';
import 'animate.css';
import { v4 as uuidv4 } from 'uuid';

const SERVER_URL = 'http://localhost:4000';
const SAVE_INTERVAL = 2000;

export default function Editor({ docId, username }) {
  const [socket, setSocket] = useState();
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const quillRef = useRef();

  // Generate a unique ID per session
  const USER_ID = uuidv4();

  useEffect(() => {
    const s = io(SERVER_URL, {
      auth: { userId: USER_ID, username }
    });
    
    s.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });
    
    s.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });
    
    setSocket(s);
    return () => s.disconnect();
  }, [username]);

  useEffect(() => {
    if (!socket || !docId) return;

    socket.emit('get-document', docId);

    socket.on('load-document', (data) => {
      const quill = quillRef.current.getEditor();
      quill.setContents(data);
      quill.enable();
    });

    socket.on('receive-changes', (delta) => {
      const quill = quillRef.current.getEditor();
      quill.updateContents(delta);
    });

    socket.on('users-update', (users) => {
      setConnectedUsers(users);
    });

    return () => {
      socket.off('load-document');
      socket.off('receive-changes');
      socket.off('users-update');
    };
  }, [socket, docId]);

  useEffect(() => {
    if (!socket) return;
    const quill = quillRef.current.getEditor();

    const handler = (delta, old, source) => {
      if (source !== 'user') return;
      socket.emit('send-changes', delta);
    };

    quill.on('text-change', handler);
    return () => quill.off('text-change', handler);
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    const interval = setInterval(() => {
      const data = quillRef.current.getEditor().getContents();
      socket.emit('save-document', data);
      setLastSaved(new Date());
    }, SAVE_INTERVAL);
    return () => clearInterval(interval);
  }, [socket]);

  const copyDocumentId = () => {
    navigator.clipboard.writeText(window.location.href);
    // You could add a toast notification here
  };

  const formatLastSaved = () => {
    if (!lastSaved) return 'Never';
    const now = new Date();
    const diff = Math.floor((now - lastSaved) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return lastSaved.toLocaleTimeString();
  };

  return (
    <div className="editor-container">
      {/* Modern Navigation Bar */}
      <Navbar className="modern-navbar" expand="lg">
        <Container fluid>
          <Navbar.Brand className="text-white fw-bold">
            <i className="fas fa-file-alt me-2"></i>
            Collaborative Editor
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto align-items-center">
              <div className="d-flex align-items-center me-4">
                <div className={`status-indicator me-2 ${isConnected ? 'connected' : 'disconnected'}`}></div>
                <span className="text-white-50 small">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              <div className="text-white-50 small me-4">
                <i className="fas fa-save me-1"></i>
                Last saved: {formatLastSaved()}
              </div>
              
              <Button
                variant="outline-light"
                size="sm"
                onClick={copyDocumentId}
                className="me-3"
              >
                <i className="fas fa-copy me-1"></i>
                Copy Link
              </Button>
              
              <Button
                variant="outline-light"
                size="sm"
                onClick={() => window.location.href = '/'}
              >
                <i className="fas fa-home me-1"></i>
                Home
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container fluid className="py-4">
        {/* Document Header */}
        <Row className="mb-4">
          <Col>
            <Card className="modern-card animate-fade-in">
              <Card.Body className="p-4">
                <Row className="align-items-center">
                  <Col md={6}>
                    <div className="d-flex align-items-center">
                      <i className="fas fa-hashtag text-primary me-2"></i>
                      <span className="text-muted me-2">Document ID:</span>
                      <Badge 
                        bg="primary" 
                        className="px-3 py-2 fw-normal"
                        style={{ fontSize: '14px' }}
                      >
                        {docId}
                      </Badge>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="d-flex align-items-center justify-content-md-end mt-3 mt-md-0">
                      <span className="text-muted me-3">
                        <i className="fas fa-users me-1"></i>
                        {connectedUsers.length} user{connectedUsers.length !== 1 ? 's' : ''} online
                      </span>
                      <div className="d-flex gap-2">
                        {connectedUsers.map(([userId, name]) => (
                          <div
                            key={userId}
                            className={`user-avatar ${userId === USER_ID ? 'current-user' : ''}`}
                            title={userId === USER_ID ? 'You' : name}
                          >
                            {userId === USER_ID ? (
                              <i className="fas fa-user"></i>
                            ) : (
                              name.charAt(0).toUpperCase()
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Editor */}
        <Row>
          <Col>
            <Card className="modern-card animate-fade-in-up">
              <Card.Body className="p-0">
                <div className="editor-wrapper">
                  <ReactQuill
                    ref={quillRef}
                    theme="snow"
                    style={{ 
                      minHeight: '70vh',
                      border: 'none'
                    }}
                    modules={{
                      toolbar: [
                        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'color': [] }, { 'background': [] }],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        [{ 'indent': '-1'}, { 'indent': '+1' }],
                        [{ 'align': [] }],
                        ['link', 'image', 'video'],
                        ['clean']
                      ]
                    }}
                  />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
