const studentRoutes = require('./index');

module.exports = async function(fastify, options) {
    // Register routes without authentication for public endpoints
    fastify.register(studentRoutes, { prefix: '/v1' });
};