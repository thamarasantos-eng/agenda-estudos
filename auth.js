import express from 'express';
import { cadastrar, login, perfil } from '../controllers/auth.js';
import { validar } from '../middlewares/auth.js';

const router = express.Router();

/* ROTAS DE /auth */
router.post('/cadastro', cadastrar);
router.post('/login', login);
router.get('/me', validar, perfil);

export default router;
