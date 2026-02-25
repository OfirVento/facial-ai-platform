/**
 * Server Backend — Express + WebSocket
 * Handles real-time communication between client and AI agents
 */

import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { v4 as uuid } from 'uuid';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files in production
app.use(express.static(join(__dirname, '../../dist')));

const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Session storage
const sessions = new Map();

// REST API endpoints
app.post('/api/session', (req, res) => {
  const sessionId = uuid();
  sessions.set(sessionId, {
    id: sessionId,
    created: Date.now(),
    morphState: {},
    history: [],
    versions: [],
    patientInfo: req.body.patientInfo || {}
  });
  res.json({ sessionId });
});

app.get('/api/session/:id', (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json(session);
});

app.post('/api/session/:id/morph', (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  session.morphState = { ...session.morphState, ...req.body.changes };
  session.history.push({ type: 'morph', changes: req.body.changes, timestamp: Date.now() });
  res.json({ morphState: session.morphState });
});

app.post('/api/session/:id/version', (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const version = {
    name: req.body.name || `Version ${session.versions.length + 1}`,
    state: { ...session.morphState },
    timestamp: Date.now()
  };
  session.versions.push(version);
  res.json({ version, versions: session.versions });
});

app.get('/api/session/:id/report', (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  res.json({
    title: 'Facial Design Consultation Report',
    sessionId: session.id,
    date: new Date().toISOString(),
    patient: session.patientInfo,
    morphState: session.morphState,
    versions: session.versions,
    historyLength: session.history.length
  });
});

// WebSocket for real-time communication
wss.on('connection', (ws) => {
  const clientId = uuid();
  console.log(`Client connected: ${clientId}`);

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());

      switch (message.type) {
        case 'morph_update':
          // Broadcast morph changes to all connected clients in same session
          wss.clients.forEach(client => {
            if (client !== ws && client.readyState === 1) {
              client.send(JSON.stringify({
                type: 'morph_sync',
                changes: message.changes,
                from: clientId
              }));
            }
          });
          break;

        case 'chat_message':
          // Echo back with AI response (client-side AI handles processing)
          ws.send(JSON.stringify({
            type: 'chat_ack',
            messageId: message.id,
            timestamp: Date.now()
          }));
          break;

        case 'expression':
          // Broadcast expression animation
          wss.clients.forEach(client => {
            if (client.readyState === 1) {
              client.send(JSON.stringify({
                type: 'expression_play',
                expression: message.expression
              }));
            }
          });
          break;
      }
    } catch (e) {
      console.error('WS message error:', e);
    }
  });

  ws.on('close', () => {
    console.log(`Client disconnected: ${clientId}`);
  });

  // Send welcome
  ws.send(JSON.stringify({ type: 'connected', clientId }));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n  🧬 Facial AI Platform Server`);
  console.log(`  ━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`  HTTP:  http://localhost:${PORT}`);
  console.log(`  WS:    ws://localhost:${PORT}/ws`);
  console.log(`  ━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});
