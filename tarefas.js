import express from 'express';
import {
    listar,
    buscar,
    criar,
    atualizar,
    alterarStatus,
    remover,
} from '../controllers/tarefas.js';

const router = express.Router();

/* ROTAS DE /tarefas (todas exigem login) */
router.get('/', listar);               // filtros: ?busca= &disciplina= &status= &ordem=asc|desc
router.get('/:id', buscar);
router.post('/', criar);
router.put('/:id', atualizar);
router.patch('/:id/status', alterarStatus); // marca/desmarca como concluída
router.delete('/:id', remover);

export default router;
