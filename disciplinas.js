import express from 'express';
import {
    listar,
    buscar,
    criar,
    atualizar,
    remover,
} from '../controllers/disciplinas.js';

const router = express.Router();

/* ROTAS DE /disciplinas (todas exigem login) */
router.get('/', listar);
router.get('/:id', buscar);
router.post('/', criar);
router.put('/:id', atualizar);
router.delete('/:id', remover);

export default router;
