// Indexa todas as rotas da API (padrão da aula 07)
import express from 'express';
import auth from './routes/auth.js';
import disciplinas from './routes/disciplinas.js';
import tarefas from './routes/tarefas.js';
import { validar } from './middlewares/auth.js';

const router = express.Router();

// Rota simples para testar se a API está no ar
router.get('/', (req, res) => {
    res.json({ status: 'API Agenda de Estudos no ar' });
});

// Rotas públicas: cadastro e login
router.use('/auth', auth);

// Rotas protegidas: só com token JWT válido (aula 10)
router.use('/disciplinas', validar, disciplinas);
router.use('/tarefas', validar, tarefas);

export default router;
