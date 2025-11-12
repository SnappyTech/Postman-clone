const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'Postman Clone API',
    description: 'Swagger documentation for all APIs in postman_clone_db',
    version: '1.0.0',
  },
  host: 'localhost:3000',
  schemes: ['http'],
  basePath: '/api',
  consumes: ['application/json'],
  produces: ['application/json'],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }], // global security (applies to all unless overridden)
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./index.js'];

swaggerAutogen(outputFile, endpointsFiles, doc);
