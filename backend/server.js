// server.js
const fastify = require('fastify');
const path = require('path');
const fastifyStatic = require('@fastify/static');
const fastifyCors = require('@fastify/cors');
const swagger = require('@fastify/swagger');
const swaggerUi = require('@fastify/swagger-ui');

// Import routes
const routes = require('./routes/routes');
const { Server } = require('http');

(async () => {
  try {
    console.log('Starting server...');
    
    const server = fastify({
      logger: {
        level: 'info',
      }
    });

    // Register CORS first
    await server.register(fastifyCors, {
      origin: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true
    });

    // Swagger documentation
    await server.register(swagger, {
      swagger: {
        info: {
          title: 'Student Attendance Management System API',
          description: 'API documentation for Student Attendance Management System',
          version: '1.0.0'
        },
        host: 'localhost:1000',
        schemes: ['http'],
        consumes: ['application/json'],
        produces: ['application/json'],
      }
    });

    await server.register(swaggerUi, {
      routePrefix: '/docs',
      uiConfig: {
        docExpansion: 'full',
        deepLinking: false
      }
    });

    

    // Register routes
    await server.register(routes, { prefix: '/api' });

    // Health check
    server.get('/api/health', async (request, reply) => {
      return { status: 'OK', message: 'Server is running', timestamp: new Date().toISOString() };
    });

    // Simple login endpoint for UI consistency
    server.post('/api/auth/login', async (request, reply) => {
      try {
        const { username, password } = request.body;
        
        if (!username || !password) {
          return reply.code(400).send({ success: false, error: 'Username and password are required' });
        }
        
        const users = {
          "Trinethra": { password: "24x55a3204", role: "student", id: 1 },
          "Siva": { password: "24x55a3205", role: "student", id: 2 },
          "Vinith": { password: "24x55a3212", role: "student", id: 3 },
          "Admin": { password: "admin123", role: "admin", id: 4 },
          "Teacher": { password: "teacher123", role: "teacher", id: 5 }
        };
        
        if (users[username] && users[username].password === password) {
          const user = {
            id: users[username].id,
            username: username,
            role: users[username].role,
            name: username
          };
          
          return { 
            success: true, 
            user: user,
            token: 'no-auth-required'
          };
        }
        
        return reply.code(401).send({ success: false, error: 'Invalid credentials' });
      } catch (error) {
        console.error('Login error:', error);
        return reply.code(500).send({ success: false, error: 'Internal server error' });
      }
    });

    // Serve static files
    server.register(fastifyStatic, {
      root: path.join(__dirname, '../'),
      prefix: '/',
    });

    // Serve frontend for all other routes
    server.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith('/api')) {
        return reply.code(404).send({ error: 'API endpoint not found' });
      }
      
      reply.type('text/html').send(`
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="utf-8" />
            <link rel="icon" href="/favicon.ico" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="theme-color" content="#000000" />
            <meta name="description" content="Student Attendance System" />
            <title>Student Attendance System</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
              }
              .loading {
                color: white;
                font-size: 1.5rem;
                text-align: center;
              }
            </style>
          </head>
          <body>
            <div id="root">
              <div class="loading">Loading Student Attendance System...</div>
            </div>
            <script>
              setTimeout(() => {
                window.location.href = '/index.html';
              }, 1000);
            </script>
          </body>
        </html>
      `);
    });

    // Start server
    const PORT = process.env.PORT || 1000;
    await server.ready();
    server.swagger();
    
    await server.listen({ 
      port: PORT, 
      host: '0.0.0.0'
    });
    
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📚 API docs available on http://localhost:${PORT}/docs`);
    console.log(`🔓 Authentication: DISABLED - All endpoints are open`);
    
  } catch (err) {
    console.error('❌ Server startup error:', err);
    process.exit(1);
  }
})();






