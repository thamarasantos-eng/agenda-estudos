/* =========================================================
 * Agenda de Estudos - frontend
 * Consome a API própria (Node.js + Express) com fetch.
 * ========================================================= */

const API = 'http://localhost:3000';

// O token JWT fica salvo no navegador para não perder o login ao recarregar a página
let token = localStorage.getItem('token') || '';
let disciplinas = [];       // cache das disciplinas para preencher os <select>
let editandoDisciplina = null;
let editandoTarefa = null;

const $ = (seletor) => document.querySelector(seletor);

/* ---------------------------------------------------------
 * Função única para chamar a API.
 * Coloca o header Authorization: Bearer <token> (aula 10)
 * --------------------------------------------------------- */
const api = async (caminho, opcoes = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const resposta = await fetch(API + caminho, {
        method: opcoes.method || 'GET',
        headers,
        body: opcoes.body ? JSON.stringify(opcoes.body) : undefined
    });

    // Token vencido ou inválido: volta para a tela de login
    if (resposta.status === 401 && token) {
        sair();
        throw new Error('Sua sessão expirou. Entre novamente.');
    }

    if (resposta.status === 204) return null;
    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.message || 'Erro na requisição');
    return dados;
};

/* Aviso rápido no canto da tela */
let timerAviso;
const avisar = (texto, erro = false) => {
    const aviso = $('#aviso');
    aviso.textContent = texto;
    aviso.className = 'visivel' + (erro ? ' erro' : '');
    clearTimeout(timerAviso);
    timerAviso = setTimeout(() => (aviso.className = ''), 2500);
};

/* =========================================================
 * LOGIN / CADASTRO
 * ========================================================= */
document.querySelectorAll('.aba').forEach((aba) => {
    aba.addEventListener('click', () => {
        document.querySelectorAll('.aba').forEach((a) => a.classList.remove('ativa'));
        aba.classList.add('ativa');
        $('#form-login').hidden = aba.dataset.aba !== 'login';
        $('#form-cadastro').hidden = aba.dataset.aba !== 'cadastro';
        $('#msg-login').textContent = '';
    });
});

const entrarNoSistema = (dados) => {
    token = dados.token;
    localStorage.setItem('token', token);
    localStorage.setItem('nome', dados.usuario.nome);
    mostrarApp();
};

$('#form-login').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
        const dados = await api('/auth/login', {
            method: 'POST',
            body: { email: $('#login-email').value, senha: $('#login-senha').value }
        });
        event.target.reset();
        entrarNoSistema(dados);
    } catch (erro) {
        $('#msg-login').textContent = erro.message;
    }
});

$('#form-cadastro').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
        const dados = await api('/auth/cadastro', {
            method: 'POST',
            body: {
                nome: $('#cad-nome').value,
                email: $('#cad-email').value,
                senha: $('#cad-senha').value
            }
        });
        event.target.reset();
        entrarNoSistema(dados);
    } catch (erro) {
        $('#msg-login').textContent = erro.message;
    }
});

function sair() {
    token = '';
    localStorage.removeItem('token');
    localStorage.removeItem('nome');
    $('#tela-app').hidden = true;
    $('#tela-login').hidden = false;
}
$('#btn-sair').addEventListener('click', sair);

const mostrarApp = async () => {
    $('#tela-login').hidden = true;
    $('#tela-app').hidden = false;
    $('#nome-usuario').textContent = 'Olá, ' + (localStorage.getItem('nome') || '');
    await carregarDisciplinas();
    await carregarTarefas();
};

/* =========================================================
 * DISCIPLINAS
 * ========================================================= */
const carregarDisciplinas = async () => {
    try {
        disciplinas = await api('/disciplinas');
        montarListaDisciplinas();
        preencherSelects();
    } catch (erro) {
        avisar(erro.message, true);
    }
};

const montarListaDisciplinas = () => {
    const lista = $('#lista-disciplinas');
    lista.innerHTML = '';

    if (disciplinas.length === 0) {
        const li = document.createElement('li');
        li.className = 'vazio';
        li.textContent = 'Nenhuma disciplina cadastrada';
        lista.appendChild(li);
        return;
    }

    disciplinas.forEach((d) => {
        const li = document.createElement('li');
        li.style.setProperty('--cor', d.cor);

        // textContent em vez de innerHTML: o texto digitado nunca vira HTML
        const info = document.createElement('div');
        info.className = 'info';
        const titulo = document.createElement('div');
        titulo.className = 'titulo';
        titulo.textContent = d.nome;
        const detalhe = document.createElement('div');
        detalhe.className = 'detalhe';
        detalhe.textContent = `${d.professor || 'Sem professor'} · ${d.pendentes} pendente(s)`;
        info.append(titulo, detalhe);

        const acoes = document.createElement('div');
        acoes.className = 'acoes';
        acoes.append(
            botao('✏️', 'Editar', () => editarDisciplina(d)),
            botao('🗑️', 'Excluir', () => removerDisciplina(d))
        );

        li.append(info, acoes);
        lista.appendChild(li);
    });
};

const preencherSelects = () => {
    const opcoes = (primeira) => {
        const frag = document.createDocumentFragment();
        const op0 = document.createElement('option');
        op0.value = '';
        op0.textContent = primeira;
        frag.appendChild(op0);
        disciplinas.forEach((d) => {
            const op = document.createElement('option');
            op.value = d.id;
            op.textContent = d.nome;
            frag.appendChild(op);
        });
        return frag;
    };
    const filtro = $('#filtro-disciplina');
    const valorFiltro = filtro.value;
    filtro.replaceChildren(opcoes('Todas as disciplinas'));
    filtro.value = valorFiltro;

    const select = $('#tar-disciplina');
    const valorSelect = select.value;
    select.replaceChildren(opcoes('Sem disciplina'));
    select.value = valorSelect;
};

$('#form-disciplina').addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = {
        nome: $('#disc-nome').value,
        professor: $('#disc-professor').value,
        cor: $('#disc-cor').value
    };
    try {
        if (editandoDisciplina) {
            await api(`/disciplinas/${editandoDisciplina}`, { method: 'PUT', body });
            avisar('Disciplina atualizada');
        } else {
            await api('/disciplinas', { method: 'POST', body });
            avisar('Disciplina adicionada');
        }
        cancelarEdicaoDisciplina();
        await carregarDisciplinas();
        await carregarTarefas();
    } catch (erro) {
        avisar(erro.message, true);
    }
});

const editarDisciplina = (d) => {
    editandoDisciplina = d.id;
    $('#disc-nome').value = d.nome;
    $('#disc-professor').value = d.professor || '';
    $('#disc-cor').value = d.cor;
    $('#btn-disc').textContent = 'Salvar';
    $('#btn-disc-cancelar').hidden = false;
    $('#disc-nome').focus();
};

const cancelarEdicaoDisciplina = () => {
    editandoDisciplina = null;
    $('#form-disciplina').reset();
    $('#btn-disc').textContent = 'Adicionar';
    $('#btn-disc-cancelar').hidden = true;
};
$('#btn-disc-cancelar').addEventListener('click', cancelarEdicaoDisciplina);

const removerDisciplina = async (d) => {
    if (!confirm(`Excluir a disciplina "${d.nome}"? As tarefas dela ficarão sem disciplina.`)) return;
    try {
        await api(`/disciplinas/${d.id}`, { method: 'DELETE' });
        avisar('Disciplina excluída');
        await carregarDisciplinas();
        await carregarTarefas();
    } catch (erro) {
        avisar(erro.message, true);
    }
};

/* =========================================================
 * TAREFAS
 * ========================================================= */
const NOMES_TIPO = {
    prova: 'Prova', trabalho: 'Trabalho', leitura: 'Leitura', exercicio: 'Exercício', outro: 'Outro'
};

const hoje = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10); // 'AAAA-MM-DD' no horário local
};

const formatarData = (iso) => {
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
};

const carregarTarefas = async () => {
    // Filtros vão na query string, como na aula 07 (?nome=...&ordem=...)
    const params = new URLSearchParams();
    if ($('#filtro-busca').value) params.set('busca', $('#filtro-busca').value);
    if ($('#filtro-disciplina').value) params.set('disciplina', $('#filtro-disciplina').value);
    if ($('#filtro-status').value) params.set('status', $('#filtro-status').value);
    params.set('ordem', $('#filtro-ordem').value);

    try {
        const tarefas = await api('/tarefas?' + params.toString());
        montarListaTarefas(tarefas);
    } catch (erro) {
        avisar(erro.message, true);
    }
};

const montarListaTarefas = (tarefas) => {
    const lista = $('#lista-tarefas');
    lista.innerHTML = '';

    if (tarefas.length === 0) {
        const li = document.createElement('li');
        li.className = 'vazio';
        li.textContent = 'Nenhuma tarefa encontrada';
        lista.appendChild(li);
        return;
    }

    tarefas.forEach((t) => {
        const li = document.createElement('li');
        if (t.concluida) li.classList.add('concluida');
        if (t.disciplina_cor) li.style.setProperty('--cor', t.disciplina_cor);

        const check = document.createElement('input');
        check.type = 'checkbox';
        check.checked = !!t.concluida;
        check.title = 'Marcar como concluída';
        check.addEventListener('change', () => alterarStatus(t.id, check.checked));

        const info = document.createElement('div');
        info.className = 'info';
        const titulo = document.createElement('div');
        titulo.className = 'titulo';
        titulo.textContent = t.titulo;

        const detalhe = document.createElement('div');
        detalhe.className = 'detalhe';
        const atrasada = !t.concluida && t.data_entrega < hoje();
        const data = document.createElement('span');
        data.textContent = formatarData(t.data_entrega) + (atrasada ? ' (atrasada)' : '');
        if (atrasada) data.className = 'atrasada';
        detalhe.append(
            `${NOMES_TIPO[t.tipo]} · ${t.disciplina_nome || 'Sem disciplina'} · `,
            data
        );
        info.append(titulo, detalhe);

        if (t.descricao) {
            const desc = document.createElement('div');
            desc.className = 'detalhe';
            desc.textContent = t.descricao;
            info.appendChild(desc);
        }

        const acoes = document.createElement('div');
        acoes.className = 'acoes';
        acoes.append(
            botao('✏️', 'Editar', () => editarTarefa(t)),
            botao('🗑️', 'Excluir', () => removerTarefa(t))
        );

        li.append(check, info, acoes);
        lista.appendChild(li);
    });
};

$('#form-tarefa').addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = {
        titulo: $('#tar-titulo').value,
        disciplina_id: $('#tar-disciplina').value || null,
        tipo: $('#tar-tipo').value,
        data_entrega: $('#tar-data').value,
        descricao: $('#tar-descricao').value,
        concluida: editandoTarefa ? editandoTarefa.concluida : 0
    };
    try {
        if (editandoTarefa) {
            await api(`/tarefas/${editandoTarefa.id}`, { method: 'PUT', body });
            avisar('Tarefa atualizada');
        } else {
            await api('/tarefas', { method: 'POST', body });
            avisar('Tarefa adicionada');
        }
        cancelarEdicaoTarefa();
        await carregarDisciplinas(); // atualiza o contador de pendentes
        await carregarTarefas();
    } catch (erro) {
        avisar(erro.message, true);
    }
});

const editarTarefa = (t) => {
    editandoTarefa = t;
    $('#tar-titulo').value = t.titulo;
    $('#tar-disciplina').value = t.disciplina_id || '';
    $('#tar-tipo').value = t.tipo;
    $('#tar-data').value = t.data_entrega;
    $('#tar-descricao').value = t.descricao || '';
    $('#titulo-form-tarefa').textContent = 'Editar tarefa';
    $('#btn-tarefa').textContent = 'Salvar alterações';
    $('#btn-tarefa-cancelar').hidden = false;
    $('#tar-titulo').focus();
};

const cancelarEdicaoTarefa = () => {
    editandoTarefa = null;
    $('#form-tarefa').reset();
    $('#titulo-form-tarefa').textContent = 'Nova tarefa';
    $('#btn-tarefa').textContent = 'Adicionar tarefa';
    $('#btn-tarefa-cancelar').hidden = true;
};
$('#btn-tarefa-cancelar').addEventListener('click', cancelarEdicaoTarefa);

const alterarStatus = async (id, concluida) => {
    try {
        await api(`/tarefas/${id}/status`, { method: 'PATCH', body: { concluida } });
        await carregarDisciplinas();
        await carregarTarefas();
    } catch (erro) {
        avisar(erro.message, true);
    }
};

const removerTarefa = async (t) => {
    if (!confirm(`Excluir a tarefa "${t.titulo}"?`)) return;
    try {
        await api(`/tarefas/${t.id}`, { method: 'DELETE' });
        avisar('Tarefa excluída');
        if (editandoTarefa?.id === t.id) cancelarEdicaoTarefa();
        await carregarDisciplinas();
        await carregarTarefas();
    } catch (erro) {
        avisar(erro.message, true);
    }
};

// Filtros: recarrega a lista sempre que algum mudar
let timerBusca;
$('#filtro-busca').addEventListener('input', () => {
    clearTimeout(timerBusca);
    timerBusca = setTimeout(carregarTarefas, 300); // espera parar de digitar
});
['#filtro-disciplina', '#filtro-status', '#filtro-ordem'].forEach((s) =>
    $(s).addEventListener('change', carregarTarefas)
);

/* Cria um botão pequeno de ação */
function botao(icone, titulo, acao) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = icone;
    b.title = titulo;
    b.setAttribute('aria-label', titulo);
    b.addEventListener('click', acao);
    return b;
}

/* =========================================================
 * INÍCIO: se já tem token salvo, confere com a API
 * ========================================================= */
const iniciar = async () => {
    if (!token) return;
    try {
        const usuario = await api('/auth/me');
        localStorage.setItem('nome', usuario.nome);
        mostrarApp();
    } catch {
        sair();
    }
};
iniciar();
