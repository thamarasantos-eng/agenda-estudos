import 'dotenv/config'; // lê o arquivo .env
import express from 'express';
import cors from 'cors';
import indexRouter from './index.js';

const app = express();

app.use(cors());         // libera o acesso do frontend (Live Server roda em outra porta) - aula 09
app.use(express.json()); // converte o corpo da requisição de JSON para objeto - aula 06

app.use('/', indexRouter); // todas as rotas ficam no index.js - aula 07

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
