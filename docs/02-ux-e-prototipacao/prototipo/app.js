'use strict';

(() => {
  /* ========================================================================
     Constantes, Utilitários e Persistência Local
     ======================================================================== */
  const STORAGE_KEY = 'meta_gestao_ux_v1';
  const SESSION_KEY = 'meta_gestao_session_v1';

  const STATUS_META = {
    P: { code: 'P', label: 'Pendente', order: 1, next: 'A' },
    A: { code: 'A', label: 'Andamento', order: 2, next: 'S' },
    S: { code: 'S', label: 'Sucesso', order: 3, next: 'P' },
  };

  const VIEW_META = {
    guide: { label: 'Guia de uso', title: 'Guia de uso | Meta-Gestão' },
    dashboard: { label: 'Dashboard', title: 'Dashboard & Calendário | Meta-Gestão' },
    tasks: { label: 'Tarefas e Critérios', title: 'Tarefas e Critérios | Meta-Gestão' },
  };

  const AUTH_TITLES = {
    login: 'Login | Meta-Gestão',
    recovery: 'Recuperação | Meta-Gestão',
    register: 'Cadastro | Meta-Gestão',
  };

  const DASH_SLIDES = [
    { id: 'overview', title: 'Resumo P/A/S & Pontuação' },
    { id: 'categories', title: 'Pontuação por Categoria' },
    { id: 'top', title: 'Top Prioridades (Maior Soma)' },
    { id: 'criteria', title: 'Impacto & Média dos Critérios' },
  ];

  const ptCollator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toISODate(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function offsetDaysISO(offset) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return toISODate(d);
  }

  function formatDateBR(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    if (!y || !m || !d) return iso;
    return `${d}/${m}/${y}`;
  }

  function formatNumber(n) {
    const rounded = Math.round(n * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createStarterCriteria() {
    return [
      {
        id: 'crit_impacto',
        name: 'Impacto',
        description: 'Quanto a conclusão gera valor direto no resultado final.',
        min: 0,
        max: 5,
        weight: 2,
        active: true,
        archived: false,
      },
      {
        id: 'crit_urgencia',
        name: 'Urgência',
        description: 'Proximidade do prazo ou dependência de outras entregas.',
        min: 0,
        max: 5,
        weight: 1.5,
        active: true,
        archived: false,
      },
      {
        id: 'crit_viabilidade',
        name: 'Viabilidade',
        description: 'Clareza de escopo e facilidade de executar imediatamente.',
        min: 0,
        max: 10,
        weight: 1,
        active: true,
        archived: false,
      },
      {
        id: 'crit_alinhamento',
        name: 'Alinhamento',
        description: 'Aderência direta às metas principais do projeto/TCC.',
        min: 0,
        max: 5,
        weight: 1,
        active: true,
        archived: false,
      },
    ];
  }

  function createStarterTasks(isDemo) {
    if (!isDemo) {
      return [
        {
          id: uid('task'),
          title: 'Definir critérios pessoais de priorização',
          category: 'Pessoal',
          description: 'Ajustar escalas e pesos no painel de Critérios conforme sua rotina.',
          dueDate: offsetDaysISO(1),
          status: 'A',
          scores: { crit_impacto: 5, crit_urgencia: 4, crit_viabilidade: 9, crit_alinhamento: 5 },
        },
        {
          id: uid('task'),
          title: 'Cadastrar principais entregas da semana',
          category: 'Trabalho',
          description: 'Inserir tarefas com prazo para visualizar no Calendário.',
          dueDate: offsetDaysISO(3),
          status: 'P',
          scores: { crit_impacto: 4, crit_urgencia: 3, crit_viabilidade: 8, crit_alinhamento: 4 },
        },
      ];
    }

    return [
      {
        id: 'task_1',
        title: 'Finalizar protótipo funcional da Fase 2 (TCC)',
        category: 'TCC',
        description: 'Validar telas de login, guia, dashboard, critérios e planilha.',
        dueDate: offsetDaysISO(0),
        status: 'A',
        scores: { crit_impacto: 5, crit_urgencia: 5, crit_viabilidade: 9, crit_alinhamento: 5 },
      },
      {
        id: 'task_2',
        title: 'Revisar requisitos funcionais e regras de negócio',
        category: 'TCC',
        description: 'Fechar unidades 1.3 e 1.4 para desbloquear arquitetura.',
        dueDate: offsetDaysISO(2),
        status: 'P',
        scores: { crit_impacto: 5, crit_urgencia: 4, crit_viabilidade: 8, crit_alinhamento: 5 },
      },
      {
        id: 'task_3',
        title: 'Modelar diagrama de casos de uso UML',
        category: 'Estudos',
        description: 'Cobrir atores, gestão de critérios e exportação CSV/JSON.',
        dueDate: offsetDaysISO(5),
        status: 'P',
        scores: { crit_impacto: 4, crit_urgencia: 3, crit_viabilidade: 7, crit_alinhamento: 5 },
      },
      {
        id: 'task_4',
        title: 'Organizar guia de estilo e tipografia',
        category: 'TCC',
        description: 'Cores P/A/S, Belgrano, Aldrich, Aclonica e Google Sans Code.',
        dueDate: offsetDaysISO(-2),
        status: 'S',
        scores: { crit_impacto: 4, crit_urgencia: 4, crit_viabilidade: 10, crit_alinhamento: 4 },
      },
      {
        id: 'task_5',
        title: 'Preparar apresentação parcial para banca',
        category: 'Trabalho',
        description: 'Montar roteiro demonstrando cálculo automático da Soma.',
        dueDate: offsetDaysISO(7),
        status: 'A',
        scores: { crit_impacto: 5, crit_urgencia: 3, crit_viabilidade: 6, crit_alinhamento: 5 },
      },
      {
        id: 'task_6',
        title: 'Backup e exportação semanal das metas',
        category: 'Pessoal',
        description: 'Gerar arquivo CSV/JSON de segurança da sessão local.',
        dueDate: offsetDaysISO(0),
        status: 'S',
        scores: { crit_impacto: 3, crit_urgencia: 2, crit_viabilidade: 10, crit_alinhamento: 3 },
      },
    ];
  }

  function createDefaultStore() {
    return {
      users: [
        {
          username: 'admin',
          password: '1234',
          recoveryCode: 'META-2026',
          hasSeenGuide: false, // Primeiro login leva ao Guia de Uso conforme user-flow.mmd
          criteria: createStarterCriteria(),
          tasks: createStarterTasks(true),
        },
      ],
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createDefaultStore();
        saveStore(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.users) || parsed.users.length === 0) {
        const initial = createDefaultStore();
        saveStore(initial);
        return initial;
      }
      return parsed;
    } catch {
      return createDefaultStore();
    }
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* Ignora erro de quota em modo privado */
    }
  }

  /* ========================================================================
     Estado em Memória da Interface
     ======================================================================== */
  let store = loadStore();
  let currentUsername = localStorage.getItem(SESSION_KEY) || null;
  let currentAuthView = 'login';
  let currentAppView = 'dashboard';

  const today = new Date();
  let calYear = today.getFullYear();
  let calMonth = today.getMonth();
  let selectedDateISO = toISODate(today);
  let dashSlideIndex = 0;

  let taskFilters = {
    query: '',
    status: 'ALL',
    category: 'ALL',
  };

  let taskSort = {
    key: 'soma',
    direction: 'descending',
  };

  let pendingDeleteCriterionId = null;
  let pendingDeleteTaskId = null;
  let pendingToastFocusReturn = null;

  /* ========================================================================
     Referências de DOM
     ======================================================================== */
  const appStage = document.getElementById('app-stage');
  const skipLink = document.getElementById('skip-link');
  const authShell = document.getElementById('auth-shell');
  const appShell = document.getElementById('app-shell');

  const authNotice = document.getElementById('auth-notice');
  const authNoticeText = document.getElementById('auth-notice-text');
  const authViews = {
    login: document.getElementById('view-login'),
    recovery: document.getElementById('view-recovery'),
    register: document.getElementById('view-register'),
  };

  const appViews = {
    guide: document.getElementById('view-guide'),
    dashboard: document.getElementById('view-dashboard'),
    tasks: document.getElementById('view-tasks'),
  };

  const selectorTrigger = document.getElementById('selector-trigger');
  const selectorLabel = document.getElementById('selector-label');
  const selectorMenu = document.getElementById('selector-menu');
  const headerUserPill = document.getElementById('header-user-pill');

  const firstLoginBanner = document.getElementById('first-login-banner');

  const calMonthLabel = document.getElementById('cal-month-label');
  const calGrid = document.getElementById('cal-grid');
  const calSelectedDateLabel = document.getElementById('cal-selected-date-label');
  const calDayTasks = document.getElementById('cal-day-tasks');

  const dashSlideSubtitle = document.getElementById('dash-slide-subtitle');
  const dashSlideDots = document.getElementById('dash-slide-dots');
  const dashSlideBody = document.getElementById('dash-slide-body');

  const btnToggleCriteria = document.getElementById('btn-toggle-criteria');
  const criteriaPanelBody = document.getElementById('criteria-panel-body');
  const criteriaListEl = document.getElementById('criteria-list');
  const criteriaCountLabel = document.getElementById('criteria-count-label');
  const archivedCriteriaBox = document.getElementById('archived-criteria-box');
  const archivedCriteriaSummary = document.getElementById('archived-criteria-summary');
  const archivedCriteriaList = document.getElementById('archived-criteria-list');

  const tasksTable = document.getElementById('tasks-table');
  const tasksThead = document.getElementById('tasks-thead');
  const tasksTbody = document.getElementById('tasks-tbody');
  const tasksSummaryBar = document.getElementById('tasks-summary-bar');
  const filterQueryInput = document.getElementById('filter-query');
  const filterCategorySelect = document.getElementById('filter-category-select');

  const dialogCriterion = document.getElementById('dialog-criterion');
  const formCriterion = document.getElementById('form-criterion');
  const dialogDeleteCriterion = document.getElementById('dialog-delete-criterion');
  const dialogTask = document.getElementById('dialog-task');
  const formTask = document.getElementById('form-task');
  const dialogDeleteTask = document.getElementById('dialog-delete-task');
  const dialogReset = document.getElementById('dialog-reset');

  const toastRegion = document.getElementById('toast-region');
  const srAnnouncer = document.getElementById('sr-announcer');

  /* ========================================================================
     Helpers de Usuário e Cálculos
     ======================================================================== */
  function getCurrentUser() {
    if (!currentUsername) return null;
    return store.users.find((u) => u.username.toLowerCase() === currentUsername.toLowerCase()) || null;
  }

  function getActiveCriteria(user) {
    return (user?.criteria || []).filter((c) => !c.archived && c.active);
  }

  function getVisibleCriteria(user) {
    return (user?.criteria || []).filter((c) => !c.archived);
  }

  function getArchivedCriteria(user) {
    return (user?.criteria || []).filter((c) => c.archived);
  }

  function calculateTaskSoma(task, activeCriteria) {
    let total = 0;
    for (const crit of activeCriteria) {
      const raw = Number(task.scores?.[crit.id] ?? crit.min);
      const clamped = Math.min(crit.max, Math.max(crit.min, Number.isFinite(raw) ? raw : crit.min));
      total += clamped * crit.weight;
    }
    return Math.round(total * 100) / 100;
  }

  function persist() {
    saveStore(store);
  }

  /* ========================================================================
     Acessibilidade: Anúncios (ariaNotify com fallback) e Toasts (popover="manual")
     ======================================================================== */
  function announceSR(message) {
    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(message);
      return;
    }
    srAnnouncer.textContent = '';
    requestAnimationFrame(() => {
      srAnnouncer.textContent = message;
    });
  }

  function showToast(message, tone = 'info') {
    // Evita empilhar toasts enquanto um modal bloqueante está aberto
    if (document.querySelector('dialog[open]')) {
      announceSR(message);
      return;
    }

    pendingToastFocusReturn = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // Remove toast anterior para manter pilha limpa e legível em telas 320px
    toastRegion.querySelectorAll('.toast-item').forEach((el) => {
      if (typeof el.hidePopover === 'function' && el.matches(':popover-open')) {
        el.hidePopover();
      }
      el.remove();
    });

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.dataset.tone = tone;
    toast.id = uid('toast');
    toast.setAttribute('popover', 'manual');

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-item__close';
    closeBtn.setAttribute('aria-label', 'Fechar notificação');
    closeBtn.setAttribute('popovertarget', toast.id);
    closeBtn.setAttribute('popovertargetaction', 'hide');
    closeBtn.textContent = '×';

    toast.append(textSpan, closeBtn);
    toastRegion.append(toast);

    const hasNativePopover = Object.hasOwn(HTMLElement.prototype, 'popover');
    let timer = null;

    const dismiss = (manual = false) => {
      clearTimeout(timer);
      if (hasNativePopover) {
        try {
          if (toast.matches(':popover-open')) toast.hidePopover();
        } catch {
          /* já fechado */
        }
      } else {
        toast.classList.remove(':popover-open');
      }
      toast.remove();
      if (manual && pendingToastFocusReturn && document.contains(pendingToastFocusReturn)) {
        pendingToastFocusReturn.focus();
      }
    };

    closeBtn.addEventListener('click', () => dismiss(true));

    if (hasNativePopover) {
      toast.showPopover();
    } else {
      toast.classList.add(':popover-open');
    }

    announceSR(message);

    const scheduleAutoClose = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (toast.contains(document.activeElement)) return;
        dismiss(false);
      }, 4200);
    };

    toast.addEventListener('focusin', () => clearTimeout(timer));
    toast.addEventListener('focusout', scheduleAutoClose);
    scheduleAutoClose();
  }

  /* ========================================================================
     Barra de Pré-visualização UX (Responsivo vs Mobile Wireframe)
     ======================================================================== */
  document.querySelectorAll('[data-viewport-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.viewportMode;
      appStage.dataset.viewport = mode;
      document.querySelectorAll('[data-viewport-mode]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      announceSR(mode === 'mobile' ? 'Modo de visualização Mobile Wireframe ativado.' : 'Modo de visualização Responsivo ativado.');
    });
  });

  /* ========================================================================
     Toggle Mostrar / Ocultar Senha
     ======================================================================== */
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.togglePassword;
      const input = document.getElementById(targetId);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', String(!showing));
      btn.setAttribute('aria-label', showing ? 'Mostrar senha' : 'Ocultar senha');
    });
  });

  /* ========================================================================
     Fluxo de Autenticação (Login, Recuperação, Cadastro)
     ======================================================================== */
  function setAuthNotice(text, tone = 'info', tag = 'AVISO') {
    authNotice.dataset.tone = tone;
    authNotice.querySelector('.notice-banner__tag').textContent = tag;
    authNoticeText.textContent = text;
  }

  function clearFormErrors(form) {
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });
  }

  function setFieldError(input, errEl, message) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = message;
    } else {
      input.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
    }
  }

  function switchAuthView(viewName, focusHeading = true) {
    currentAuthView = viewName;
    Object.entries(authViews).forEach(([key, section]) => {
      section.hidden = key !== viewName;
    });
    document.title = AUTH_TITLES[viewName] || 'Meta-Gestão';

    if (viewName === 'login') {
      setAuthNotice('Sessão local ativa. Demo: login "admin" · senha "1234" (código: META-2026).', 'info', 'AVISO');
    } else if (viewName === 'recovery') {
      setAuthNotice('Selecione Login ou Senha e informe seu código de recuperação cadastrado.', 'info', 'RECUPERAÇÃO');
    } else if (viewName === 'register') {
      setAuthNotice('Cadastre seu acesso local. No primeiro login você verá o Guia de Uso.', 'info', 'CADASTRO');
    }

    if (focusHeading) {
      const heading = authViews[viewName]?.querySelector('h1');
      heading?.focus();
    }
  }

  document.querySelectorAll('[data-auth-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchAuthView(btn.dataset.authNav, true);
    });
  });

  // Validação no blur e limpeza no input (Modern Web Guidance — Forms)
  function wireGentleValidation(input, errEl, validator) {
    let touched = false;
    input.addEventListener('input', () => {
      touched = true;
      if (input.getAttribute('aria-invalid') === 'true') {
        const msg = validator(input.value);
        if (!msg) setFieldError(input, errEl, '');
      }
    });
    input.addEventListener('blur', () => {
      if (!touched && !input.value) return;
      setFieldError(input, errEl, validator(input.value));
    });
  }

  const formLogin = document.getElementById('form-login');
  const loginUserEl = document.getElementById('login-username');
  const loginPassEl = document.getElementById('login-password');
  const loginUserErr = document.getElementById('login-username-err');
  const loginPassErr = document.getElementById('login-password-err');

  wireGentleValidation(loginUserEl, loginUserErr, (v) => (!v.trim() ? 'Informe seu login.' : ''));
  wireGentleValidation(loginPassEl, loginPassErr, (v) => (!v ? 'Informe sua senha.' : ''));

  document.getElementById('btn-fill-demo').addEventListener('click', () => {
    loginUserEl.value = 'admin';
    loginPassEl.value = '1234';
    clearFormErrors(formLogin);
    setAuthNotice('Credenciais demo preenchidas. Clique em "Entrar" para iniciar o fluxo.', 'success', 'DEMO');
    loginUserEl.focus();
  });

  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(formLogin);

    const username = loginUserEl.value.trim();
    const password = loginPassEl.value;

    let firstInvalid = null;
    if (!username) {
      setFieldError(loginUserEl, loginUserErr, 'Informe seu login.');
      firstInvalid = loginUserEl;
    }
    if (!password) {
      setFieldError(loginPassEl, loginPassErr, 'Informe sua senha.');
      if (!firstInvalid) firstInvalid = loginPassEl;
    }
    if (firstInvalid) {
      setAuthNotice('Preencha login e senha para entrar.', 'error', 'ERRO');
      firstInvalid.focus();
      return;
    }

    const user = store.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    if (!user || user.password !== password) {
      setAuthNotice('Login ou senha inválidos. Verifique os dados ou use "Esqueci senha/login".', 'error', 'ERRO');
      setFieldError(loginPassEl, loginPassErr, 'Credenciais não conferem.');
      loginPassEl.focus();
      return;
    }

    startSession(user);
  });

  // Cadastro
  const formRegister = document.getElementById('form-register');
  const regUserEl = document.getElementById('reg-username');
  const regPassEl = document.getElementById('reg-password');
  const regCodeEl = document.getElementById('reg-code');
  const regUserErr = document.getElementById('reg-username-err');
  const regPassErr = document.getElementById('reg-password-err');
  const regCodeErr = document.getElementById('reg-code-err');

  wireGentleValidation(regUserEl, regUserErr, (v) => (v.trim().length < 3 ? 'Use ao menos 3 caracteres.' : ''));
  wireGentleValidation(regPassEl, regPassErr, (v) => (v.length < 4 ? 'A senha deve ter no mínimo 4 caracteres.' : ''));
  wireGentleValidation(regCodeEl, regCodeErr, (v) => (v.trim().length < 4 ? 'Informe um código com ao menos 4 caracteres.' : ''));

  document.getElementById('btn-gen-code').addEventListener('click', () => {
    const code = `MTG-${Math.floor(1000 + Math.random() * 9000)}`;
    regCodeEl.value = code;
    setFieldError(regCodeEl, regCodeErr, '');
    setAuthNotice(`Código gerado: ${code}. Anote-o para recuperação local.`, 'info', 'CÓDIGO');
  });

  formRegister.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(formRegister);

    const username = regUserEl.value.trim();
    const password = regPassEl.value;
    const recoveryCode = regCodeEl.value.trim().toUpperCase();

    let firstInvalid = null;
    if (username.length < 3) {
      setFieldError(regUserEl, regUserErr, 'Use ao menos 3 caracteres para o login.');
      firstInvalid = regUserEl;
    } else if (store.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      setFieldError(regUserEl, regUserErr, 'Este login já está cadastrado localmente.');
      firstInvalid = regUserEl;
    }

    if (password.length < 4) {
      setFieldError(regPassEl, regPassErr, 'A senha deve ter no mínimo 4 caracteres.');
      if (!firstInvalid) firstInvalid = regPassEl;
    }

    if (recoveryCode.length < 4) {
      setFieldError(regCodeEl, regCodeErr, 'Informe um código de recuperação com ao menos 4 caracteres.');
      if (!firstInvalid) firstInvalid = regCodeEl;
    }

    if (firstInvalid) {
      setAuthNotice('Corrija os campos destacados antes de concluir o cadastro.', 'error', 'ERRO');
      firstInvalid.focus();
      return;
    }

    const newUser = {
      username,
      password,
      recoveryCode,
      hasSeenGuide: false,
      criteria: createStarterCriteria(),
      tasks: createStarterTasks(false),
    };

    store.users.push(newUser);
    persist();
    formRegister.reset();
    startSession(newUser);
  });

  // Recuperação (Login | Senha)
  const formRecovery = document.getElementById('form-recovery');
  const recCodeEl = document.getElementById('recovery-code');
  const recCodeErr = document.getElementById('recovery-code-err');
  const recNewPassGroup = document.getElementById('recovery-new-password-group');
  const recNewPassEl = document.getElementById('recovery-new-password');
  const recNewPassErr = document.getElementById('recovery-new-password-err');

  formRecovery.querySelectorAll('input[name="recoveryMode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const isPasswordMode = radio.value === 'password' && radio.checked;
      recNewPassGroup.hidden = !isPasswordMode;
      recNewPassEl.required = isPasswordMode;
      clearFormErrors(formRecovery);
    });
  });

  formRecovery.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(formRecovery);

    const mode = formRecovery.querySelector('input[name="recoveryMode"]:checked')?.value || 'login';
    const code = recCodeEl.value.trim().toUpperCase();

    if (!code) {
      setFieldError(recCodeEl, recCodeErr, 'Informe o código de recuperação.');
      setAuthNotice('Digite seu código de recuperação cadastrado.', 'error', 'ERRO');
      recCodeEl.focus();
      return;
    }

    const user = store.users.find((u) => u.recoveryCode.toUpperCase() === code);
    if (!user) {
      setFieldError(recCodeEl, recCodeErr, 'Código não encontrado neste navegador.');
      setAuthNotice('Nenhuma conta encontrada para este código de recuperação.', 'error', 'ERRO');
      recCodeEl.focus();
      return;
    }

    if (mode === 'login') {
      setAuthNotice(`Conta localizada! Seu login é "${user.username}". Volte ao Login para acessar.`, 'success', 'SUCESSO');
      loginUserEl.value = user.username;
    } else {
      const newPass = recNewPassEl.value;
      if (newPass.length < 4) {
        setFieldError(recNewPassEl, recNewPassErr, 'A nova senha deve ter no mínimo 4 caracteres.');
        setAuthNotice('Defina uma nova senha válida (mínimo 4 caracteres).', 'error', 'ERRO');
        recNewPassEl.focus();
        return;
      }
      user.password = newPass;
      persist();
      recNewPassEl.value = '';
      loginUserEl.value = user.username;
      setAuthNotice(`Senha redefinida para "${user.username}"! Volte ao Login e entre com a nova senha.`, 'success', 'SUCESSO');
    }
  });

  /* ========================================================================
     Sessão e Roteamento das Telas Internas
     ======================================================================== */
  function startSession(user) {
    currentUsername = user.username;
    localStorage.setItem(SESSION_KEY, user.username);
    authShell.hidden = true;
    appShell.hidden = false;
    skipLink.setAttribute('href', '#main-focus');
    headerUserPill.textContent = `@${user.username}`;

    // Fluxo fiel ao user-flow.mmd:
    // 1 -.- |Primeiro Login| 0[Guia de uso] -.-> 2[Dashboard]
    // 1 --> 2[Dashboard] (logins seguintes)
    if (!user.hasSeenGuide) {
      firstLoginBanner.hidden = false;
      navigateTo('guide', true);
      showToast(`Bem-vindo, ${user.username}! Primeiro login: conheça o Guia de Uso.`, 'success');
    } else {
      firstLoginBanner.hidden = true;
      navigateTo('dashboard', true);
      showToast(`Sessão restaurada para ${user.username}.`, 'success');
    }
  }

  function logoutSession() {
    closeSelectorMenu();
    currentUsername = null;
    localStorage.removeItem(SESSION_KEY);
    appShell.hidden = true;
    authShell.hidden = false;
    skipLink.setAttribute('href', '#auth-main');
    formLogin.reset();
    switchAuthView('login', true);
    setAuthNotice('Você saiu da sua sessão local com segurança.', 'info', 'SESSÃO');
  }

  function navigateTo(viewName, moveFocus = true) {
    const user = getCurrentUser();
    if (!user) return;

    const resolvedView = viewName === 'criteria' ? 'tasks' : viewName;
    currentAppView = resolvedView;
    Object.entries(appViews).forEach(([key, el]) => {
      el.hidden = key !== resolvedView;
    });

    const meta = VIEW_META[resolvedView] || VIEW_META.dashboard;
    selectorLabel.textContent = meta.label;
    document.title = meta.title;

    // Atualiza estado visual e ARIA no Seletor e nas abas desktop
    selectorMenu.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.nav === resolvedView));
    });
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      if (btn.dataset.nav === resolvedView) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    renderCurrentView();

    if (moveFocus) {
      const heading = appViews[resolvedView]?.querySelector('h1');
      heading?.focus();
    }
  }

  function renderCurrentView() {
    if (currentAppView === 'dashboard') {
      renderCalendar();
      renderDashboardSlide();
    } else if (currentAppView === 'tasks') {
      renderCriteriaView();
      renderTasksView();
    }
  }

  // Botão recolher/expandir painel de Critérios dentro de Tarefas e Critérios
  btnToggleCriteria.addEventListener('click', () => {
    const expanded = btnToggleCriteria.getAttribute('aria-expanded') === 'true';
    btnToggleCriteria.setAttribute('aria-expanded', String(!expanded));
    criteriaPanelBody.hidden = expanded;
  });

  // Botão "Ir para o Dashboard ->" do Guia de Uso (0 -.-> 2)
  document.getElementById('btn-finish-guide').addEventListener('click', () => {
    const user = getCurrentUser();
    if (user && !user.hasSeenGuide) {
      user.hasSeenGuide = true;
      persist();
      firstLoginBanner.hidden = true;
    }
    navigateTo('dashboard', true);
  });

  /* ========================================================================
     Menu "Seletor" — Popover + Focusgroup + Anchor Positioning com Fallbacks
     ======================================================================== */
  const hasPopoverAPI = Object.hasOwn(HTMLElement.prototype, 'popover');
  const hasInvokerAPI = 'commandForElement' in HTMLButtonElement.prototype;
  const hasAnchorPos = CSS.supports('position-area: block-end');
  const hasFocusGroup = 'focusGroup' in HTMLElement.prototype;

  let selectorEnterOnOpen = false;
  let selectorPointerDown = false;

  function isSelectorOpen() {
    if (hasPopoverAPI) return selectorMenu.matches(':popover-open');
    return selectorMenu.classList.contains(':popover-open');
  }

  function positionSelectorFallback() {
    if (hasAnchorPos) return;
    const rect = selectorTrigger.getBoundingClientRect();
    const menuWidth = Math.max(selectorMenu.offsetWidth || 250, rect.width);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12));
    const top = Math.min(rect.bottom + 6, window.innerHeight - 280);
    selectorMenu.style.left = `${left}px`;
    selectorMenu.style.top = `${Math.max(12, top)}px`;
  }

  function getMenuItems() {
    return [...selectorMenu.querySelectorAll('button')].filter((b) => !b.disabled);
  }

  function openSelectorMenu(enterFirst = false) {
    selectorEnterOnOpen = enterFirst;
    if (hasPopoverAPI) {
      if (!selectorMenu.matches(':popover-open')) {
        try {
          selectorMenu.showPopover({ source: selectorTrigger });
        } catch {
          selectorMenu.showPopover();
        }
      }
    } else {
      selectorMenu.classList.add(':popover-open');
      handleSelectorToggle(true);
    }
  }

  function closeSelectorMenu(restoreFocus = false) {
    if (hasPopoverAPI) {
      if (selectorMenu.matches(':popover-open')) selectorMenu.hidePopover();
    } else if (selectorMenu.classList.contains(':popover-open')) {
      selectorMenu.classList.remove(':popover-open');
      handleSelectorToggle(false);
    }
    if (restoreFocus) selectorTrigger.focus();
  }

  function handleSelectorToggle(open) {
    selectorTrigger.setAttribute('aria-expanded', String(open));
    if (open) {
      positionSelectorFallback();
      if (selectorEnterOnOpen) {
        selectorEnterOnOpen = false;
        getMenuItems()[0]?.focus({ preventScroll: true });
      }
    }
  }

  if (!hasInvokerAPI && hasPopoverAPI) {
    selectorTrigger.setAttribute('popovertarget', 'selector-menu');
  } else if (!hasPopoverAPI) {
    selectorTrigger.addEventListener('click', () => {
      if (isSelectorOpen()) closeSelectorMenu();
      else openSelectorMenu(!selectorPointerDown);
    });
    document.addEventListener('pointerdown', (e) => {
      if (isSelectorOpen() && !selectorMenu.contains(e.target) && !selectorTrigger.contains(e.target)) {
        closeSelectorMenu();
      }
    });
  }

  selectorTrigger.addEventListener('pointerdown', () => {
    selectorPointerDown = true;
    requestAnimationFrame(() => {
      selectorPointerDown = false;
    });
  });

  selectorTrigger.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isSelectorOpen()) {
        openSelectorMenu(true);
      } else {
        getMenuItems()[0]?.focus({ preventScroll: true });
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      selectorEnterOnOpen = true;
    }
  });

  selectorMenu.addEventListener('toggle', (e) => {
    handleSelectorToggle(e.newState === 'open');
  });

  selectorMenu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSelectorMenu(true);
    } else if (e.key === 'Tab') {
      closeSelectorMenu(false);
    }
  });

  // Fallback para focusgroup="menu nomemory" em navegadores sem suporte nativo
  if (!hasFocusGroup) {
    const group = selectorMenu.querySelector('[focusgroup~="menu"]');
    if (group) {
      group.setAttribute('role', 'menu');
      group.querySelectorAll('button:not([role])').forEach((item) => item.setAttribute('role', 'menuitem'));
      group.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        const items = getMenuItems();
        const current = items.indexOf(document.activeElement);
        if (current < 0) return;
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? items.length - 1
              : (current + (event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
        event.preventDefault();
        items[next].focus({ preventScroll: true });
      });
    }
  }

  // Navegação e ações no Seletor e atalhos
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      const targetView = navBtn.dataset.nav;
      closeSelectorMenu();
      navigateTo(targetView, true);
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.action;
      closeSelectorMenu();
      if (action === 'logout') logoutSession();
      else if (action === 'export-csv') exportTasksCSV();
      else if (action === 'export-json') exportTasksJSON();
      else if (action === 'open-reset') dialogReset.showModal();
    }
  });

  /* ========================================================================
     TELA 5: CALENDÁRIO & DASHBOARD
     ======================================================================== */
  const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });

  function renderCalendar() {
    const user = getCurrentUser();
    if (!user) return;
    const activeCriteria = getActiveCriteria(user);

    const firstOfMonth = new Date(calYear, calMonth, 1);
    const formattedMonth = monthFormatter.format(firstOfMonth);
    calMonthLabel.textContent = formattedMonth.charAt(0).toUpperCase() + formattedMonth.slice(1);

    const startWeekday = firstOfMonth.getDay();
    const gridStart = new Date(calYear, calMonth, 1 - startWeekday);
    const todayISO = toISODate(new Date());

    // Mapa de tarefas por data ISO
    const byDate = new Map();
    for (const task of user.tasks) {
      if (!task.dueDate) continue;
      if (!byDate.has(task.dueDate)) byDate.set(task.dueDate, []);
      byDate.get(task.dueDate).push(task);
    }

    calGrid.innerHTML = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const iso = toISODate(d);
      const isCurrentMonth = d.getMonth() === calMonth;
      const dayTasks = byDate.get(iso) || [];

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      if (!isCurrentMonth) btn.classList.add('cal-day--other');
      if (iso === todayISO) btn.classList.add('cal-day--today');
      if (iso === selectedDateISO) btn.classList.add('cal-day--selected');

      btn.setAttribute('aria-pressed', String(iso === selectedDateISO));
      btn.setAttribute(
        'aria-label',
        `${d.getDate()} de ${monthFormatter.format(d)}, ${dayTasks.length} ${dayTasks.length === 1 ? 'tarefa' : 'tarefas'}`
      );

      const numSpan = document.createElement('span');
      numSpan.className = 'cal-day__num';
      numSpan.textContent = String(d.getDate());

      const dotsWrap = document.createElement('span');
      dotsWrap.className = 'cal-day__dots';
      dotsWrap.setAttribute('aria-hidden', 'true');

      dayTasks.slice(0, 4).forEach((t) => {
        const dot = document.createElement('span');
        dot.className = `cal-dot cal-dot--${t.status.toLowerCase()}`;
        dotsWrap.append(dot);
      });

      btn.append(numSpan, dotsWrap);
      btn.addEventListener('click', () => {
        selectedDateISO = iso;
        if (!isCurrentMonth) {
          calYear = d.getFullYear();
          calMonth = d.getMonth();
        }
        renderCalendar();
      });

      calGrid.append(btn);
    }

    // Painel de tarefas do dia selecionado
    const selectedTasks = (byDate.get(selectedDateISO) || []).slice().sort((a, b) => {
      return calculateTaskSoma(b, activeCriteria) - calculateTaskSoma(a, activeCriteria);
    });

    calSelectedDateLabel.textContent = `Tarefas em ${formatDateBR(selectedDateISO)}`;
    calDayTasks.innerHTML = '';

    if (selectedTasks.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-inline';
      empty.textContent = 'Nenhuma tarefa agendada para esta data.';
      calDayTasks.append(empty);
      return;
    }

    for (const task of selectedTasks) {
      const li = document.createElement('li');
      li.className = 'day-task-item';

      const left = document.createElement('div');
      left.className = 'day-task-item__left';

      const pill = document.createElement('span');
      pill.className = `pas-pill pas-pill--${task.status.toLowerCase()}`;
      pill.textContent = task.status;

      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'text-link day-task-item__title';
      titleBtn.textContent = task.title;
      titleBtn.addEventListener('click', () => openTaskDialog(task));

      left.append(pill, titleBtn);

      const score = document.createElement('span');
      score.className = 'day-task-item__score';
      score.textContent = `${formatNumber(calculateTaskSoma(task, activeCriteria))} pts`;

      li.append(left, score);
      calDayTasks.append(li);
    }
  }

  document.getElementById('cal-prev-month').addEventListener('click', () => {
    calMonth -= 1;
    if (calMonth < 0) {
      calMonth = 11;
      calYear -= 1;
    }
    renderCalendar();
  });

  document.getElementById('cal-next-month').addEventListener('click', () => {
    calMonth += 1;
    if (calMonth > 11) {
      calMonth = 0;
      calYear += 1;
    }
    renderCalendar();
  });

  document.getElementById('cal-today-btn').addEventListener('click', () => {
    const now = new Date();
    calYear = now.getFullYear();
    calMonth = now.getMonth();
    selectedDateISO = toISODate(now);
    renderCalendar();
  });

  document.getElementById('btn-add-task-day').addEventListener('click', () => {
    openTaskDialog(null, selectedDateISO);
  });

  // Carrossel do Dashboard (< [ Dashboard ] >)
  function renderDashboardSlide() {
    const user = getCurrentUser();
    if (!user) return;
    const activeCriteria = getActiveCriteria(user);
    const tasks = user.tasks;

    const slide = DASH_SLIDES[dashSlideIndex];
    dashSlideSubtitle.textContent = slide.title;

    // Indicadores de slide
    dashSlideDots.innerHTML = '';
    DASH_SLIDES.forEach((s, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slide-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(idx === dashSlideIndex));
      dot.setAttribute('aria-label', `Painel ${idx + 1}: ${s.title}`);
      dot.addEventListener('click', () => {
        dashSlideIndex = idx;
        renderDashboardSlide();
      });
      dashSlideDots.append(dot);
    });

    const scoredTasks = tasks.map((t) => ({
      ...t,
      soma: calculateTaskSoma(t, activeCriteria),
    }));

    const totalTasks = scoredTasks.length;
    const countP = scoredTasks.filter((t) => t.status === 'P').length;
    const countA = scoredTasks.filter((t) => t.status === 'A').length;
    const countS = scoredTasks.filter((t) => t.status === 'S').length;

    const totalPoints = scoredTasks.reduce((acc, t) => acc + t.soma, 0);
    const donePoints = scoredTasks.filter((t) => t.status === 'S').reduce((acc, t) => acc + t.soma, 0);
    const completionPct = totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0;

    if (slide.id === 'overview') {
      const pctP = totalTasks ? (countP / totalTasks) * 100 : 0;
      const pctA = totalTasks ? (countA / totalTasks) * 100 : 0;
      const pctS = totalTasks ? (countS / totalTasks) * 100 : 0;

      dashSlideBody.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-box">
            <span class="kpi-box__label">Total de tarefas</span>
            <span class="kpi-box__value">${totalTasks}</span>
          </div>
          <div class="kpi-box kpi-box--highlight">
            <span class="kpi-box__label">Soma acumulada</span>
            <span class="kpi-box__value">${formatNumber(totalPoints)}</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-box__label">Pontos concluídos (S)</span>
            <span class="kpi-box__value">${formatNumber(donePoints)}</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-box__label">Progresso ponderado</span>
            <span class="kpi-box__value">${completionPct}%</span>
          </div>
        </div>

        <div>
          <div class="pas-stacked-bar" role="img" aria-label="Distribuição de status: ${countP} pendentes, ${countA} em andamento, ${countS} concluídas">
            <span class="pas-bar-seg pas-bar-seg--p" style="inline-size: ${pctP}%"></span>
            <span class="pas-bar-seg pas-bar-seg--a" style="inline-size: ${pctA}%"></span>
            <span class="pas-bar-seg pas-bar-seg--s" style="inline-size: ${pctS}%"></span>
          </div>
        </div>

        <div class="pas-stats-row">
          <div class="pas-stat-card">
            <span class="pas-pill pas-pill--p">P</span>
            <span class="pas-stat-card__num">${countP}</span>
            <span class="pas-stat-card__label">Pendente</span>
          </div>
          <div class="pas-stat-card">
            <span class="pas-pill pas-pill--a">A</span>
            <span class="pas-stat-card__num">${countA}</span>
            <span class="pas-stat-card__label">Andamento</span>
          </div>
          <div class="pas-stat-card">
            <span class="pas-pill pas-pill--s">S</span>
            <span class="pas-stat-card__num">${countS}</span>
            <span class="pas-stat-card__label">Sucesso</span>
          </div>
        </div>
      `;
    } else if (slide.id === 'categories') {
      const catMap = new Map();
      for (const t of scoredTasks) {
        const key = t.category || 'Sem categoria';
        const cur = catMap.get(key) || { name: key, points: 0, count: 0, done: 0 };
        cur.points += t.soma;
        cur.count += 1;
        if (t.status === 'S') cur.done += 1;
        catMap.set(key, cur);
      }
      const cats = [...catMap.values()].sort((a, b) => b.points - a.points);
      const maxPts = cats[0]?.points || 1;

      if (cats.length === 0) {
        dashSlideBody.innerHTML = `<p class="empty-inline">Cadastre tarefas para visualizar o ranking por categoria.</p>`;
        return;
      }

      dashSlideBody.innerHTML = `
        <ul class="bar-chart-list" role="list">
          ${cats
            .map((c) => {
              const width = Math.max(8, Math.round((c.points / maxPts) * 100));
              return `
                <li class="bar-row">
                  <div class="bar-row__meta">
                    <span><strong>${escapeHTML(c.name)}</strong> (${c.done}/${c.count} concluídas)</span>
                    <span class="bar-row__score">${formatNumber(c.points)} pts</span>
                  </div>
                  <div class="bar-track" aria-hidden="true">
                    <div class="bar-fill" style="inline-size: ${width}%"></div>
                  </div>
                </li>
              `;
            })
            .join('')}
        </ul>
      `;
    } else if (slide.id === 'top') {
      const openTasks = scoredTasks
        .filter((t) => t.status !== 'S')
        .sort((a, b) => b.soma - a.soma)
        .slice(0, 5);

      dashSlideBody.innerHTML = '';
      if (openTasks.length === 0) {
        const p = document.createElement('p');
        p.className = 'empty-inline';
        p.textContent = 'Todas as tarefas estão concluídas (S)! Ótima produtividade.';
        dashSlideBody.append(p);
        return;
      }

      const ul = document.createElement('ul');
      ul.className = 'rank-list';
      ul.setAttribute('role', 'list');

      openTasks.forEach((t, idx) => {
        const li = document.createElement('li');
        li.className = 'rank-item';

        const left = document.createElement('div');
        left.className = 'rank-item__left';

        const pos = document.createElement('span');
        pos.className = 'rank-pos';
        pos.textContent = `#${idx + 1}`;

        const info = document.createElement('div');
        info.className = 'rank-item__info';

        const title = document.createElement('div');
        title.className = 'rank-item__title';
        title.textContent = t.title;

        const sub = document.createElement('div');
        sub.className = 'rank-item__sub';
        sub.textContent = `${t.category} · Prazo ${formatDateBR(t.dueDate)}`;

        info.append(title, sub);
        left.append(pos, info);

        const right = document.createElement('div');
        right.className = 'rank-item__right';

        const score = document.createElement('span');
        score.className = 'day-task-item__score';
        score.textContent = formatNumber(t.soma);

        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'btn btn--tiny btn--primary';
        doneBtn.textContent = 'Concluir';
        doneBtn.setAttribute('aria-label', `Concluir tarefa ${t.title}`);
        doneBtn.addEventListener('click', () => {
          const real = user.tasks.find((item) => item.id === t.id);
          if (real) {
            real.status = 'S';
            persist();
            renderCalendar();
            renderDashboardSlide();
            showToast(`"${real.title}" marcada como Sucesso (S)!`, 'success');
          }
        });

        right.append(score, doneBtn);
        li.append(left, right);
        ul.append(li);
      });

      dashSlideBody.append(ul);
    } else if (slide.id === 'criteria') {
      if (activeCriteria.length === 0) {
        dashSlideBody.innerHTML = `<p class="empty-inline">Nenhum critério ativo. Crie critérios para ponderar suas tarefas.</p>`;
        return;
      }

      dashSlideBody.innerHTML = `
        <ul class="bar-chart-list" role="list">
          ${activeCriteria
            .map((c) => {
              const sum = tasks.reduce((acc, t) => acc + Number(t.scores?.[c.id] ?? c.min), 0);
              const avg = tasks.length ? sum / tasks.length : 0;
              const span = Math.max(1, c.max - c.min);
              const pct = Math.max(6, Math.min(100, Math.round(((avg - c.min) / span) * 100)));
              return `
                <li class="bar-row">
                  <div class="bar-row__meta">
                    <span><strong>${escapeHTML(c.name)}</strong> (escala ${c.min}–${c.max} · peso &times;${formatNumber(c.weight)})</span>
                    <span class="bar-row__score">média ${formatNumber(avg)}</span>
                  </div>
                  <div class="bar-track" aria-hidden="true">
                    <div class="bar-fill bar-fill--accent" style="inline-size: ${pct}%"></div>
                  </div>
                </li>
              `;
            })
            .join('')}
        </ul>
      `;
    }
  }

  document.getElementById('dash-prev-slide').addEventListener('click', () => {
    dashSlideIndex = (dashSlideIndex - 1 + DASH_SLIDES.length) % DASH_SLIDES.length;
    renderDashboardSlide();
  });

  document.getElementById('dash-next-slide').addEventListener('click', () => {
    dashSlideIndex = (dashSlideIndex + 1) % DASH_SLIDES.length;
    renderDashboardSlide();
  });

  /* ========================================================================
     TELA 6: CRITÉRIOS E ESCALAS DE PESO
     ======================================================================== */
  function renderCriteriaView() {
    const user = getCurrentUser();
    if (!user) return;

    const visible = getVisibleCriteria(user);
    const activeCount = visible.filter((c) => c.active).length;
    const archived = getArchivedCriteria(user);

    criteriaCountLabel.textContent = `${activeCount} ${activeCount === 1 ? 'critério ativo' : 'critérios ativos'} (${visible.length} total)`;

    criteriaListEl.innerHTML = '';
    if (visible.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-inline';
      empty.textContent = 'Nenhum critério configurado. Clique em "+ Novo Critério" para começar.';
      criteriaListEl.append(empty);
    } else {
      visible.forEach((crit) => {
        const li = document.createElement('li');
        li.className = `criterion-card${crit.active ? '' : ' criterion-card--paused'}`;

        const main = document.createElement('div');
        main.className = 'criterion-card__main';

        const titleRow = document.createElement('div');
        titleRow.className = 'criterion-card__title-row';

        const h3 = document.createElement('h3');
        h3.textContent = crit.name;
        titleRow.append(h3);

        if (!crit.active) {
          const pausedBadge = document.createElement('span');
          pausedBadge.className = 'pas-pill pas-pill--a';
          pausedBadge.textContent = 'Pausado';
          titleRow.append(pausedBadge);
        }

        const desc = document.createElement('p');
        desc.className = 'criterion-card__desc';
        desc.textContent = crit.description || 'Sem descrição adicional.';

        main.append(titleRow, desc);

        const foot = document.createElement('div');
        foot.className = 'criterion-card__foot';

        const badges = document.createElement('div');
        badges.className = 'criterion-badges';
        badges.innerHTML = `
          <span class="meta-chip">Escala ${crit.min}–${crit.max}</span>
          <span class="meta-chip meta-chip--weight">Peso &times;${formatNumber(crit.weight)}</span>
          <span class="meta-chip meta-chip--max">Teto ${formatNumber(crit.max * crit.weight)} pts</span>
        `;

        const actions = document.createElement('div');
        actions.className = 'criterion-card__actions';

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn--tiny btn--secondary';
        toggleBtn.textContent = crit.active ? 'Pausar' : 'Ativar';
        toggleBtn.setAttribute('aria-label', `${crit.active ? 'Pausar' : 'Ativar'} critério ${crit.name}`);
        toggleBtn.addEventListener('click', () => {
          crit.active = !crit.active;
          persist();
          renderCurrentView();
          showToast(`Critério "${crit.name}" ${crit.active ? 'ativado' : 'pausado'} — planilha recalculada.`, 'info');
        });

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn--tiny btn--secondary';
        editBtn.textContent = 'Editar';
        editBtn.setAttribute('aria-label', `Editar critério ${crit.name}`);
        editBtn.addEventListener('click', () => openCriterionDialog(crit));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn--tiny btn--danger';
        delBtn.textContent = 'Excluir';
        delBtn.setAttribute('aria-label', `Excluir critério ${crit.name}`);
        delBtn.addEventListener('click', () => openDeleteCriterionDialog(crit));

        actions.append(toggleBtn, editBtn, delBtn);
        foot.append(badges, actions);
        li.append(main, foot);
        criteriaListEl.append(li);
      });
    }

    // Arquivados (histórico mantido)
    archivedCriteriaBox.hidden = archived.length === 0;
    archivedCriteriaSummary.textContent = `Critérios arquivados (${archived.length}) — histórico preservado`;
    archivedCriteriaList.innerHTML = '';

    archived.forEach((crit) => {
      const li = document.createElement('li');
      li.className = 'criterion-card criterion-card--paused';

      const main = document.createElement('div');
      main.className = 'criterion-card__main';
      main.innerHTML = `
        <div class="criterion-card__title-row">
          <h3>${escapeHTML(crit.name)}</h3>
          <span class="cat-tag">Arquivado</span>
        </div>
        <p class="criterion-card__desc">Escala ${crit.min}–${crit.max} · Peso &times;${formatNumber(crit.weight)}</p>
      `;

      const foot = document.createElement('div');
      foot.className = 'criterion-card__foot';

      const actions = document.createElement('div');
      actions.className = 'criterion-card__actions';

      const restoreBtn = document.createElement('button');
      restoreBtn.type = 'button';
      restoreBtn.className = 'btn btn--tiny btn--primary';
      restoreBtn.textContent = 'Restaurar';
      restoreBtn.setAttribute('aria-label', `Restaurar critério ${crit.name}`);
      restoreBtn.addEventListener('click', () => {
        crit.archived = false;
        crit.active = true;
        persist();
        renderCurrentView();
        showToast(`Critério "${crit.name}" restaurado à planilha ativa.`, 'success');
      });

      const purgeBtn = document.createElement('button');
      purgeBtn.type = 'button';
      purgeBtn.className = 'btn btn--tiny btn--danger';
      purgeBtn.textContent = 'Apagar definitivo';
      purgeBtn.setAttribute('aria-label', `Apagar definitivamente o critério ${crit.name}`);
      purgeBtn.addEventListener('click', () => {
        purgeCriterion(crit.id);
        renderCurrentView();
        showToast(`Critério "${crit.name}" removido definitivamente.`, 'info');
      });

      actions.append(restoreBtn, purgeBtn);
      foot.append(actions);
      li.append(main, foot);
      archivedCriteriaList.append(li);
    });
  }

  // Modal Criar / Editar Critério
  const critIdInput = document.getElementById('crit-id');
  const critNameInput = document.getElementById('crit-name');
  const critDescInput = document.getElementById('crit-desc');
  const critCustomScale = document.getElementById('crit-custom-scale');
  const critMinInput = document.getElementById('crit-min');
  const critMaxInput = document.getElementById('crit-max');
  const critWeightInput = document.getElementById('crit-weight');
  const critMaxPreview = document.getElementById('crit-max-preview');
  const dialogCriterionTitle = document.getElementById('dialog-criterion-title');

  function updateCriterionPreview() {
    const preset = formCriterion.querySelector('input[name="scalePreset"]:checked')?.value || '0-5';
    let maxVal = 5;
    if (preset === '0-10') maxVal = 10;
    else if (preset === 'custom') maxVal = Number(critMaxInput.value) || 0;
    const weight = Number(critWeightInput.value) || 1;
    critMaxPreview.textContent = `${formatNumber(maxVal * weight)} pts`;
  }

  formCriterion.querySelectorAll('input[name="scalePreset"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const isCustom = radio.value === 'custom' && radio.checked;
      critCustomScale.hidden = !isCustom;
      if (radio.value === '0-5') {
        critMinInput.value = '0';
        critMaxInput.value = '5';
      } else if (radio.value === '0-10') {
        critMinInput.value = '0';
        critMaxInput.value = '10';
      }
      updateCriterionPreview();
    });
  });

  [critMinInput, critMaxInput, critWeightInput].forEach((el) => {
    el.addEventListener('input', updateCriterionPreview);
  });

  function openCriterionDialog(crit = null) {
    formCriterion.reset();
    if (crit) {
      dialogCriterionTitle.textContent = 'Editar Critério';
      critIdInput.value = crit.id;
      critNameInput.value = crit.name;
      critDescInput.value = crit.description || '';
      critMinInput.value = String(crit.min);
      critMaxInput.value = String(crit.max);
      critWeightInput.value = String(crit.weight);

      let preset = 'custom';
      if (crit.min === 0 && crit.max === 5) preset = '0-5';
      else if (crit.min === 0 && crit.max === 10) preset = '0-10';
      formCriterion.querySelector(`input[name="scalePreset"][value="${preset}"]`).checked = true;
      critCustomScale.hidden = preset !== 'custom';
    } else {
      dialogCriterionTitle.textContent = 'Novo Critério';
      critIdInput.value = '';
      critMinInput.value = '0';
      critMaxInput.value = '5';
      critWeightInput.value = '1';
      formCriterion.querySelector('input[name="scalePreset"][value="0-5"]').checked = true;
      critCustomScale.hidden = true;
    }
    updateCriterionPreview();
    dialogCriterion.showModal();
  }

  document.getElementById('btn-new-criterion').addEventListener('click', () => openCriterionDialog(null));

  formCriterion.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const name = critNameInput.value.trim();
    const description = critDescInput.value.trim();
    const preset = formCriterion.querySelector('input[name="scalePreset"]:checked')?.value || '0-5';
    let min = 0;
    let max = 5;
    if (preset === '0-10') {
      min = 0;
      max = 10;
    } else if (preset === 'custom') {
      min = Number(critMinInput.value);
      max = Number(critMaxInput.value);
    }
    const weight = Number(critWeightInput.value);

    if (!name) {
      critNameInput.focus();
      return;
    }
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
      critMaxInput.focus();
      return;
    }
    if (!Number.isFinite(weight) || weight <= 0) {
      critWeightInput.focus();
      return;
    }

    const editId = critIdInput.value;
    if (editId) {
      const target = user.criteria.find((c) => c.id === editId);
      if (target) {
        target.name = name;
        target.description = description;
        target.min = min;
        target.max = max;
        target.weight = weight;
        // Garante que notas existentes respeitem a nova faixa
        user.tasks.forEach((t) => {
          if (t.scores && target.id in t.scores) {
            t.scores[target.id] = Math.min(max, Math.max(min, Number(t.scores[target.id])));
          }
        });
      }
      persist();
      dialogCriterion.close();
      renderCurrentView();
      showToast(`Critério "${name}" atualizado.`, 'success');
    } else {
      const newCrit = {
        id: uid('crit'),
        name,
        description,
        min,
        max,
        weight,
        active: true,
        archived: false,
      };
      user.criteria.push(newCrit);
      user.tasks.forEach((t) => {
        if (!t.scores) t.scores = {};
        t.scores[newCrit.id] = min;
      });
      persist();
      dialogCriterion.close();
      renderCurrentView();
      showToast(`Critério "${name}" adicionado à planilha.`, 'success');
    }
  });

  // Exclusão de Critério com Controle de Impacto
  function openDeleteCriterionDialog(crit) {
    const user = getCurrentUser();
    if (!user) return;
    pendingDeleteCriterionId = crit.id;
    const affectedCount = user.tasks.filter((t) => t.scores && crit.id in t.scores).length;
    document.getElementById('del-crit-summary').textContent =
      `O critério "${crit.name}" está vinculado a ${affectedCount} ${affectedCount === 1 ? 'tarefa' : 'tarefas'}. Escolha o impacto desejado:`;
    dialogDeleteCriterion.querySelector('input[name="deleteMode"][value="archive"]').checked = true;
    dialogDeleteCriterion.showModal();
  }

  function purgeCriterion(critId) {
    const user = getCurrentUser();
    if (!user) return;
    user.criteria = user.criteria.filter((c) => c.id !== critId);
    user.tasks.forEach((t) => {
      if (t.scores) delete t.scores[critId];
    });
    persist();
  }

  function handleDeleteCriterionConfirm(result) {
    const critId = pendingDeleteCriterionId;
    pendingDeleteCriterionId = null;
    dialogDeleteCriterion.returnValue = '';

    if (result !== 'confirm' || !critId) return;
    const user = getCurrentUser();
    if (!user) return;
    const crit = user.criteria.find((c) => c.id === critId);
    if (!crit) return;

    const mode = dialogDeleteCriterion.querySelector('input[name="deleteMode"]:checked')?.value || 'archive';
    if (mode === 'archive') {
      crit.archived = true;
      crit.active = false;
      persist();
      renderCurrentView();
      showToast(`Critério "${crit.name}" arquivado (histórico preservado).`, 'info');
    } else {
      purgeCriterion(critId);
      renderCurrentView();
      showToast(`Critério "${crit.name}" removido e Somas recalculadas.`, 'info');
    }
  }

  document.getElementById('form-delete-criterion').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = e.submitter?.value || 'cancel';
    if (dialogDeleteCriterion.open) dialogDeleteCriterion.close(val);
    handleDeleteCriterionConfirm(val);
  });

  dialogDeleteCriterion.addEventListener('close', () => {
    handleDeleteCriterionConfirm(dialogDeleteCriterion.returnValue);
  });

  /* ========================================================================
     TELA 7: LISTA DE TAREFAS (Planilha Inteligente)
     ======================================================================== */
  function populateCategoryFilter(user) {
    const categories = [...new Set(user.tasks.map((t) => t.category).filter(Boolean))].sort(ptCollator.compare);
    const prev = taskFilters.category;
    filterCategorySelect.innerHTML = '<option value="ALL">Todas as categorias</option>';
    categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      filterCategorySelect.append(opt);
    });
    filterCategorySelect.value = categories.includes(prev) ? prev : 'ALL';
    taskFilters.category = filterCategorySelect.value;
  }

  function getFilteredTasks(user) {
    const q = taskFilters.query.trim().toLowerCase();
    return user.tasks.filter((t) => {
      if (taskFilters.status !== 'ALL' && t.status !== taskFilters.status) return false;
      if (taskFilters.category !== 'ALL' && t.category !== taskFilters.category) return false;
      if (q) {
        const haystack = `${t.title} ${t.category} ${t.description || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function getSortValue(task, key, activeCriteria) {
    if (key === 'status') return STATUS_META[task.status]?.order || 9;
    if (key === 'title') return task.title || '';
    if (key === 'dueDate') return task.dueDate ? new Date(`${task.dueDate}T00:00:00`).getTime() : 0;
    if (key === 'soma') return calculateTaskSoma(task, activeCriteria);
    if (key.startsWith('crit:')) {
      const critId = key.slice(5);
      return Number(task.scores?.[critId] ?? 0);
    }
    return 0;
  }

  function renderTasksView() {
    const user = getCurrentUser();
    if (!user) return;
    populateCategoryFilter(user);

    const activeCriteria = getActiveCriteria(user);
    const todayISO = toISODate(new Date());

    // Monta cabeçalho dinâmico da tabela com colunas ordenáveis (Modern Web Guidance: sortable-table)
    const columns = [
      { key: 'status', label: 'P/A/S', type: 'number' },
      { key: 'title', label: 'Tarefa', type: 'text' },
      { key: 'dueDate', label: 'Prazo', type: 'number' },
      ...activeCriteria.map((c) => ({
        key: `crit:${c.id}`,
        label: c.name,
        sub: `${c.min}–${c.max} · ×${formatNumber(c.weight)}`,
        type: 'number',
      })),
      { key: 'soma', label: 'Soma', sub: 'Automática', type: 'number' },
    ];

    tasksThead.innerHTML = '';
    const headRow = document.createElement('tr');

    columns.forEach((col) => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.dataset.sortKey = col.key;
      th.dataset.type = col.type;
      if (taskSort.key === col.key) {
        th.setAttribute('aria-sort', taskSort.direction);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sort-btn';
      btn.setAttribute('commandfor', 'tasks-table');
      btn.setAttribute('command', '--sort');
      btn.setAttribute('aria-description', 'Ordenável');

      const labelWrap = document.createElement('span');
      labelWrap.textContent = col.label;
      if (col.sub) {
        const sub = document.createElement('span');
        sub.className = 'sort-btn__sub';
        sub.textContent = col.sub;
        labelWrap.append(sub);
      }

      const indicator = document.createElement('span');
      indicator.className = 'sort-indicator';
      indicator.setAttribute('aria-hidden', 'true');

      btn.append(labelWrap, indicator);
      th.append(btn);
      headRow.append(th);
    });

    const actionsTh = document.createElement('th');
    actionsTh.scope = 'col';
    actionsTh.textContent = 'Ações';
    headRow.append(actionsTh);
    tasksThead.append(headRow);

    // Fallback de clique quando Invoker Commands não é suportado
    if (!hasInvokerAPI) {
      tasksThead.querySelectorAll('button[command="--sort"]').forEach((button) => {
        button.addEventListener('click', () => sortTasksByButton(button));
      });
    }

    // Filtra e ordena inicialmente
    const filtered = getFilteredTasks(user).slice().sort((a, b) => {
      const factor = taskSort.direction === 'ascending' ? 1 : -1;
      const va = getSortValue(a, taskSort.key, activeCriteria);
      const vb = getSortValue(b, taskSort.key, activeCriteria);
      if (typeof va === 'string' && typeof vb === 'string') {
        return factor * ptCollator.compare(va, vb);
      }
      return factor * (Number(va) - Number(vb));
    });

    tasksTbody.innerHTML = '';

    if (filtered.length === 0) {
      const emptyTr = document.createElement('tr');
      const emptyTd = document.createElement('td');
      emptyTd.colSpan = columns.length + 1;
      emptyTd.className = 'empty-inline';
      emptyTd.textContent = 'Nenhuma tarefa encontrada com os filtros atuais.';
      emptyTr.append(emptyTd);
      tasksTbody.append(emptyTr);
      updateTasksSummaryBar(filtered, activeCriteria);
      return;
    }

    filtered.forEach((task) => {
      const tr = document.createElement('tr');
      tr.dataset.taskId = task.id;

      // 1. Status P/A/S clicável inline
      const statusTd = document.createElement('td');
      statusTd.dataset.value = String(STATUS_META[task.status].order);

      const statusBtn = document.createElement('button');
      statusBtn.type = 'button';
      statusBtn.className = `pas-pill pas-btn pas-pill--${task.status.toLowerCase()}`;
      statusBtn.textContent = task.status;
      statusBtn.setAttribute(
        'aria-label',
        `Status da tarefa ${task.title}: ${STATUS_META[task.status].label}. Clique para alternar.`
      );
      statusBtn.addEventListener('click', () => {
        const nextStatus = STATUS_META[task.status].next;
        task.status = nextStatus;
        persist();
        statusBtn.className = `pas-pill pas-btn pas-pill--${nextStatus.toLowerCase()}`;
        statusBtn.textContent = nextStatus;
        statusBtn.setAttribute(
          'aria-label',
          `Status da tarefa ${task.title}: ${STATUS_META[nextStatus].label}. Clique para alternar.`
        );
        statusTd.dataset.value = String(STATUS_META[nextStatus].order);
        updateTasksSummaryBar(getFilteredTasks(user), activeCriteria);
        announceSR(`Status de ${task.title} alterado para ${STATUS_META[nextStatus].label}.`);
      });
      statusTd.append(statusBtn);
      tr.append(statusTd);

      // 2. Tarefa (th scope="row" para semântica acessível)
      const titleTh = document.createElement('th');
      titleTh.scope = 'row';
      titleTh.dataset.value = task.title;

      const titleSpan = document.createElement('span');
      titleSpan.className = 'task-cell-title';
      titleSpan.textContent = task.title;

      const metaDiv = document.createElement('div');
      metaDiv.className = 'task-cell-meta';

      const catTag = document.createElement('span');
      catTag.className = 'cat-tag';
      catTag.textContent = task.category;
      metaDiv.append(catTag);

      if (task.description) {
        const descSpan = document.createElement('span');
        descSpan.className = 'task-cell-desc';
        descSpan.textContent = task.description;
        metaDiv.append(descSpan);
      }

      titleTh.append(titleSpan, metaDiv);
      tr.append(titleTh);

      // 3. Prazo
      const dateTd = document.createElement('td');
      const isOverdue = task.status !== 'S' && task.dueDate && task.dueDate < todayISO;
      dateTd.className = `date-cell${isOverdue ? ' date-cell--overdue' : ''}`;
      dateTd.dataset.value = String(task.dueDate ? new Date(`${task.dueDate}T00:00:00`).getTime() : 0);
      const timeEl = document.createElement('time');
      timeEl.dateTime = task.dueDate || '';
      timeEl.textContent = formatDateBR(task.dueDate);
      dateTd.append(timeEl);
      tr.append(dateTd);

      // 4. Colunas dinâmicas dos critérios ativos (edição inline em tempo real)
      const somaTd = document.createElement('td');
      somaTd.className = 'soma-cell';
      const somaBadge = document.createElement('span');
      somaBadge.className = 'soma-badge';

      const syncRowSoma = () => {
        const soma = calculateTaskSoma(task, activeCriteria);
        somaTd.dataset.value = String(soma);
        somaBadge.textContent = formatNumber(soma);
      };

      activeCriteria.forEach((crit) => {
        const scoreTd = document.createElement('td');
        scoreTd.className = 'score-cell';
        const val = Number(task.scores?.[crit.id] ?? crit.min);
        scoreTd.dataset.value = String(val);

        const input = document.createElement('input');
        input.type = 'number';
        input.id = `score-${task.id}-${crit.id}`;
        input.name = `score_${task.id}_${crit.id}`;
        input.className = 'inline-score-input';
        input.min = String(crit.min);
        input.max = String(crit.max);
        input.step = '1';
        input.value = String(val);
        input.setAttribute('aria-label', `Nota de ${crit.name} (${crit.min} a ${crit.max}) para ${task.title}`);

        input.addEventListener('input', () => {
          if (input.value === '') return;
          let num = Number(input.value);
          if (!Number.isFinite(num)) return;
          num = Math.min(crit.max, Math.max(crit.min, num));
          if (!task.scores) task.scores = {};
          task.scores[crit.id] = num;
          scoreTd.dataset.value = String(num);
          persist();
          syncRowSoma();
          updateTasksSummaryBar(getFilteredTasks(user), activeCriteria);
        });

        input.addEventListener('blur', () => {
          let num = Number(input.value);
          if (!Number.isFinite(num) || input.value === '') num = crit.min;
          num = Math.min(crit.max, Math.max(crit.min, num));
          input.value = String(num);
          if (!task.scores) task.scores = {};
          task.scores[crit.id] = num;
          scoreTd.dataset.value = String(num);
          persist();
          syncRowSoma();
          updateTasksSummaryBar(getFilteredTasks(user), activeCriteria);
        });

        scoreTd.append(input);
        tr.append(scoreTd);
      });

      // 5. Coluna Soma
      syncRowSoma();
      somaTd.append(somaBadge);
      tr.append(somaTd);

      // 6. Ações
      const actTd = document.createElement('td');
      const actWrap = document.createElement('div');
      actWrap.className = 'row-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn--tiny btn--secondary';
      editBtn.textContent = 'Editar';
      editBtn.setAttribute('aria-label', `Editar tarefa ${task.title}`);
      editBtn.addEventListener('click', () => openTaskDialog(task));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn--tiny btn--danger';
      delBtn.textContent = 'Excluir';
      delBtn.setAttribute('aria-label', `Excluir tarefa ${task.title}`);
      delBtn.addEventListener('click', () => openDeleteTaskDialog(task));

      actWrap.append(editBtn, delBtn);
      actTd.append(actWrap);
      tr.append(actTd);

      tasksTbody.append(tr);
    });

    updateTasksSummaryBar(filtered, activeCriteria);
  }

  function updateTasksSummaryBar(filteredTasks, activeCriteria) {
    const count = filteredTasks.length;
    const sumTotal = filteredTasks.reduce((acc, t) => acc + calculateTaskSoma(t, activeCriteria), 0);
    const avg = count > 0 ? sumTotal / count : 0;

    tasksSummaryBar.innerHTML = `
      <span>Exibindo <strong>${count}</strong> ${count === 1 ? 'tarefa' : 'tarefas'}</span>
      <span>Soma acumulada: <strong>${formatNumber(sumTotal)} pts</strong></span>
      <span>Média: <strong>${formatNumber(avg)} pts</strong></span>
    `;
  }

  // Ordenação in-place das linhas existentes (Modern Web Guidance: sortable-table)
  tasksTable.addEventListener('command', (event) => {
    if (event.command === '--sort') {
      sortTasksByButton(event.source);
    }
  });

  function reorderRowsInPlace(orderedRows) {
    const canMoveBefore = typeof tasksTbody.moveBefore === 'function';
    for (const row of orderedRows) {
      if (canMoveBefore) {
        try {
          tasksTbody.moveBefore(row, null);
        } catch {
          tasksTbody.appendChild(row);
        }
      } else {
        tasksTbody.appendChild(row);
      }
    }
  }

  function sortTasksByButton(button) {
    const th = button.closest('th');
    if (!th) return;

    const prevSort = th.getAttribute('aria-sort');
    const direction = prevSort === 'ascending' ? 'descending' : 'ascending';
    taskSort = { key: th.dataset.sortKey, direction };

    for (const header of tasksTable.tHead.rows[0].cells) {
      header.removeAttribute('aria-sort');
    }
    th.setAttribute('aria-sort', direction);

    const rows = [...tasksTbody.rows].filter((r) => r.dataset.taskId);
    const index = th.cellIndex;
    const type = th.dataset.type;
    const factor = direction === 'ascending' ? 1 : -1;

    rows.sort((a, b) => {
      const va = a.cells[index]?.dataset.value ?? a.cells[index]?.textContent.trim() ?? '';
      const vb = b.cells[index]?.dataset.value ?? b.cells[index]?.textContent.trim() ?? '';
      return factor * (type === 'number' ? Number(va) - Number(vb) : ptCollator.compare(va, vb));
    });

    reorderRowsInPlace(rows);
    const colName = button.firstChild?.textContent?.trim() || 'coluna';
    const dirLabel = direction === 'ascending' ? 'crescente' : 'decrescente';
    announceSR(`Ordenado por ${colName}, ordem ${dirLabel}, ${rows.length} tarefas.`);
  }

  // Filtros da Lista de Tarefas
  document.getElementById('form-task-filters').addEventListener('submit', (e) => e.preventDefault());

  filterQueryInput.addEventListener('input', () => {
    taskFilters.query = filterQueryInput.value;
    renderTasksView();
  });

  document.querySelectorAll('[data-status-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      taskFilters.status = btn.dataset.statusFilter;
      document.querySelectorAll('[data-status-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderTasksView();
    });
  });

  filterCategorySelect.addEventListener('change', () => {
    taskFilters.category = filterCategorySelect.value;
    renderTasksView();
  });

  /* ========================================================================
     Modal Criar / Editar Tarefa (com preview da Soma em tempo real)
     ======================================================================== */
  const taskIdInput = document.getElementById('task-id');
  const taskTitleInput = document.getElementById('task-title');
  const taskCategoryInput = document.getElementById('task-category');
  const taskDueInput = document.getElementById('task-due');
  const taskDescInput = document.getElementById('task-desc');
  const taskCriteriaInputs = document.getElementById('task-criteria-inputs');
  const taskSomaLive = document.getElementById('task-soma-live');
  const dialogTaskTitle = document.getElementById('dialog-task-title');

  function updateModalSomaPreview() {
    const user = getCurrentUser();
    if (!user) return;
    const activeCriteria = getActiveCriteria(user);
    let total = 0;
    activeCriteria.forEach((crit) => {
      const numInput = taskCriteriaInputs.querySelector(`input[type="number"][data-crit-id="${crit.id}"]`);
      const val = Number(numInput?.value ?? crit.min);
      const clamped = Math.min(crit.max, Math.max(crit.min, Number.isFinite(val) ? val : crit.min));
      total += clamped * crit.weight;
    });
    taskSomaLive.textContent = formatNumber(total);
  }

  function openTaskDialog(task = null, presetDate = null) {
    const user = getCurrentUser();
    if (!user) return;
    const activeCriteria = getActiveCriteria(user);

    formTask.reset();
    if (task) {
      dialogTaskTitle.textContent = 'Editar Tarefa';
      taskIdInput.value = task.id;
      taskTitleInput.value = task.title;
      taskCategoryInput.value = task.category;
      taskDueInput.value = task.dueDate || toISODate(new Date());
      taskDescInput.value = task.description || '';
      formTask.querySelector(`input[name="status"][value="${task.status}"]`).checked = true;
    } else {
      dialogTaskTitle.textContent = 'Nova Tarefa';
      taskIdInput.value = '';
      taskDueInput.value = presetDate || toISODate(new Date());
      formTask.querySelector('input[name="status"][value="P"]').checked = true;
    }

    taskCriteriaInputs.innerHTML = '';
    if (activeCriteria.length === 0) {
      const p = document.createElement('p');
      p.className = 'empty-inline';
      p.textContent = 'Nenhum critério ativo no momento. Clique em "+ Novo Critério" no painel de Critérios e Escalas.';
      taskCriteriaInputs.append(p);
    } else {
      activeCriteria.forEach((crit) => {
        const val = task?.scores && crit.id in task.scores ? Number(task.scores[crit.id]) : crit.min;
        const row = document.createElement('div');
        row.className = 'task-crit-row';

        const label = document.createElement('label');
        const inputId = `modal-crit-${crit.id}`;
        label.htmlFor = inputId;
        label.className = 'task-crit-row__label';
        label.textContent = crit.name;

        const meta = document.createElement('span');
        meta.className = 'task-crit-row__meta';
        meta.textContent = `${crit.min}–${crit.max} · peso ×${formatNumber(crit.weight)}`;
        label.append(meta);

        const range = document.createElement('input');
        range.type = 'range';
        range.id = `modal-range-${crit.id}`;
        range.name = `range_${crit.id}`;
        range.min = String(crit.min);
        range.max = String(crit.max);
        range.step = '1';
        range.value = String(val);
        range.setAttribute('aria-label', `Controle deslizante de ${crit.name}`);

        const num = document.createElement('input');
        num.type = 'number';
        num.id = inputId;
        num.name = `score_${crit.id}`;
        num.min = String(crit.min);
        num.max = String(crit.max);
        num.step = '1';
        num.value = String(val);
        num.dataset.critId = crit.id;

        range.addEventListener('input', () => {
          num.value = range.value;
          updateModalSomaPreview();
        });

        num.addEventListener('input', () => {
          const clamped = Math.min(crit.max, Math.max(crit.min, Number(num.value) || crit.min));
          range.value = String(clamped);
          updateModalSomaPreview();
        });

        row.append(label, range, num);
        taskCriteriaInputs.append(row);
      });
    }

    updateModalSomaPreview();
    dialogTask.showModal();
  }

  document.getElementById('btn-new-task').addEventListener('click', () => openTaskDialog(null));

  formTask.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const title = taskTitleInput.value.trim();
    const category = taskCategoryInput.value.trim() || 'Geral';
    const dueDate = taskDueInput.value || toISODate(new Date());
    const description = taskDescInput.value.trim();
    const status = formTask.querySelector('input[name="status"]:checked')?.value || 'P';

    if (!title) {
      taskTitleInput.focus();
      return;
    }

    const activeCriteria = getActiveCriteria(user);
    const editId = taskIdInput.value;
    const existing = editId ? user.tasks.find((t) => t.id === editId) : null;
    const scores = existing ? { ...existing.scores } : {};

    activeCriteria.forEach((crit) => {
      const input = taskCriteriaInputs.querySelector(`input[type="number"][data-crit-id="${crit.id}"]`);
      const num = Number(input?.value ?? crit.min);
      scores[crit.id] = Math.min(crit.max, Math.max(crit.min, Number.isFinite(num) ? num : crit.min));
    });

    if (existing) {
      existing.title = title;
      existing.category = category;
      existing.dueDate = dueDate;
      existing.description = description;
      existing.status = status;
      existing.scores = scores;
      persist();
      dialogTask.close();
      renderCurrentView();
      showToast(`Tarefa "${title}" atualizada.`, 'success');
    } else {
      user.tasks.push({
        id: uid('task'),
        title,
        category,
        dueDate,
        description,
        status,
        scores,
      });
      persist();
      dialogTask.close();
      renderCurrentView();
      showToast(`Tarefa "${title}" criada com sucesso.`, 'success');
    }
  });

  // Excluir Tarefa
  function openDeleteTaskDialog(task) {
    pendingDeleteTaskId = task.id;
    document.getElementById('del-task-copy').textContent =
      `Tem certeza que deseja excluir a tarefa "${task.title}"? Esta ação não pode ser desfeita.`;
    dialogDeleteTask.showModal();
  }

  function handleDeleteTaskConfirm(result) {
    const taskId = pendingDeleteTaskId;
    pendingDeleteTaskId = null;
    dialogDeleteTask.returnValue = '';

    if (result !== 'confirm' || !taskId) return;
    const user = getCurrentUser();
    if (!user) return;
    const removed = user.tasks.find((t) => t.id === taskId);
    user.tasks = user.tasks.filter((t) => t.id !== taskId);
    persist();
    renderCurrentView();
    showToast(`Tarefa "${removed?.title || ''}" excluída.`, 'info');
  }

  dialogDeleteTask.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = e.submitter?.value || 'cancel';
    if (dialogDeleteTask.open) dialogDeleteTask.close(val);
    handleDeleteTaskConfirm(val);
  });

  dialogDeleteTask.addEventListener('close', () => {
    handleDeleteTaskConfirm(dialogDeleteTask.returnValue);
  });

  // Resetar Demo
  let resetHandled = false;

  function handleResetConfirm(result) {
    if (resetHandled) return;
    dialogReset.returnValue = '';
    if (result !== 'confirm') return;
    resetHandled = true;
    store = createDefaultStore();
    persist();
    logoutSession();
    setAuthNotice('Dados de demonstração restaurados! Entre com admin / 1234 para testar o Primeiro Login.', 'success', 'RESET');
    setTimeout(() => {
      resetHandled = false;
    }, 0);
  }

  dialogReset.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = e.submitter?.value || 'cancel';
    if (dialogReset.open) dialogReset.close(val);
    handleResetConfirm(val);
  });

  dialogReset.addEventListener('close', () => {
    handleResetConfirm(dialogReset.returnValue);
  });

  /* ========================================================================
     Fechamento de Modais & Fallback de closedby="any" (Modern Web Guidance)
     ======================================================================== */
  document.querySelectorAll('[data-dialog-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg?.open) dlg.close('cancel');
    });
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close('cancel');
      });
    });
  }

  /* ========================================================================
     Exportação CSV e JSON (Requisito do MVP)
     ======================================================================== */
  function triggerFileDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function csvCell(val) {
    const s = String(val ?? '');
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function exportTasksCSV() {
    const user = getCurrentUser();
    if (!user) return;
    const activeCriteria = getActiveCriteria(user);

    const headers = [
      'Status (P/A/S)',
      'Descrição do Status',
      'Título',
      'Categoria',
      'Prazo',
      'Descrição',
      ...activeCriteria.map((c) => `${c.name} (x${c.weight})`),
      'Soma',
    ];

    const rows = user.tasks.map((t) => [
      t.status,
      STATUS_META[t.status]?.label || t.status,
      t.title,
      t.category,
      t.dueDate || '',
      t.description || '',
      ...activeCriteria.map((c) => t.scores?.[c.id] ?? c.min),
      calculateTaskSoma(t, activeCriteria),
    ]);

    const csvLines = [headers, ...rows].map((line) => line.map(csvCell).join(';')).join('\n');
    const filename = `meta-gestao-${user.username}-${toISODate(new Date())}.csv`;
    triggerFileDownload(filename, `\uFEFF${csvLines}`, 'text/csv;charset=utf-8;');
    showToast(`Exportação CSV concluída (${filename}).`, 'success');
  }

  function exportTasksJSON() {
    const user = getCurrentUser();
    if (!user) return;
    const activeCriteria = getActiveCriteria(user);

    const payload = {
      app: 'Meta-Gestão',
      exportedAt: new Date().toISOString(),
      user: user.username,
      criteria: user.criteria,
      tasks: user.tasks.map((t) => ({
        ...t,
        somaCalculada: calculateTaskSoma(t, activeCriteria),
      })),
    };

    const filename = `meta-gestao-${user.username}-${toISODate(new Date())}.json`;
    triggerFileDownload(filename, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8;');
    showToast(`Exportação JSON concluída (${filename}).`, 'success');
  }

  /* ========================================================================
     Inicialização da Aplicação
     ======================================================================== */
  const restoredUser = getCurrentUser();
  if (restoredUser) {
    authShell.hidden = true;
    appShell.hidden = false;
    skipLink.setAttribute('href', '#main-focus');
    headerUserPill.textContent = `@${restoredUser.username}`;
    firstLoginBanner.hidden = Boolean(restoredUser.hasSeenGuide);
    navigateTo(restoredUser.hasSeenGuide ? 'dashboard' : 'guide', false);
  } else {
    appShell.hidden = true;
    authShell.hidden = false;
    skipLink.setAttribute('href', '#auth-main');
    switchAuthView('login', false);
  }
})();
