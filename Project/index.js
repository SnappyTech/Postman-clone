require('dotenv').config();
const express = require('express');
const cors = require('cors'); 
const app = express();
const { signup, login, getProfile } = require('./controllers/auth.controller');
const { verifyToken } = require('./middleware/authMiddleware');
const { body } = require('express-validator');
const swaggerUi = require('swagger-ui-express');
const swaggerFile = require('./swagger-output.json');


app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH','DELETE','OPTIONS'],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));

app.use(express.json());

// User routes
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// Req routes
const requestRoutes = require('./routes/requestRoutes');
app.use('/api/requests', requestRoutes);

//collection routes
const collectionRoutes = require('./routes/collectionRoutes');
app.use('/api/collections', collectionRoutes);

//workspace routes
const workspaceRoutes = require('./routes/workspaceRoutes');
app.use('/api/workspaces', workspaceRoutes);

// Environment routes
const environmentRoutes = require('./routes/environmentRoutes');
app.use('/api/environments', environmentRoutes);

//------Mapping table routes------

//RequestHistory routes
const requestHistoryRoutes = require('./routes/requestHistoryRoutes');
app.use('/api/history', requestHistoryRoutes);

//collectionUser routes
const collectionUsersRoutes = require('./routes/collectionUsersRoutes');
app.use('/api/collections', collectionUsersRoutes);

//workSpaceUser Routes
const workspaceUsersRoutes = require('./routes/workspaceUsersRoutes');
app.use('/api/workspaces', workspaceUsersRoutes);

//envVar Routes
const environmentVariablesRoutes = require('./routes/environmentVariablesRoutes');
app.use('/api/environments', environmentVariablesRoutes);

//---------------------------------------------------------------------------------------------------

// Signup route with validation
app.post('/signup', [
    body('full_name').notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be 6+ chars')
], signup);

app.post('/login', login); 
app.get('/profile', verifyToken, getProfile); // Protected route 


app.post('/logout', verifyToken, (req, res) => {
  // Frontend clears token 
  res.json({ message: "Logged out successfully" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
