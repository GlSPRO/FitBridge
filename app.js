const STORAGE_KEY = "fitbridge_data_v1";

const roleMeta = {
  guest: {
    title: "Публичная зона FitBridge",
    subtitle:
      "Знакомство с платформой без входа: авторизация, регистрация, каталог тренеров и актуальные акции.",
    tabs: [
      { id: "login", label: "Авторизация" },
      { id: "register", label: "Регистрация" },
      { id: "catalog", label: "Каталог тренеров" },
      { id: "promotions", label: "Акции" },
    ],
  },
  athlete: {
    title: "Кабинет спортсмена",
    subtitle:
      "Фиксируйте тренировки, замеры и питание. Тренер получает чистые отчеты и быстрее корректирует план.",
    tabs: [
      { id: "dashboard", label: "Обзор" },
      { id: "workouts", label: "Тренировки" },
      { id: "measurements", label: "Замеры" },
      { id: "nutrition", label: "Питание" },
    ],
  },
  trainer: {
    title: "Кабинет тренера",
    subtitle:
      "Контролируйте прогресс клиентов, формируйте планы и принимайте отчеты в одном интерфейсе.",
    tabs: [
      { id: "dashboard", label: "Обзор" },
      { id: "clients", label: "Клиенты" },
      { id: "planning", label: "Планирование" },
      { id: "review", label: "Проверка отчетов" },
    ],
  },
  admin: {
    title: "Панель администратора",
    subtitle:
      "Управляйте пользователями и следите за загрузкой платформы и качеством отчетности.",
    tabs: [
      { id: "dashboard", label: "Обзор" },
      { id: "users", label: "Пользователи" },
      { id: "analytics", label: "Аналитика" },
      { id: "settings", label: "Настройки" },
    ],
  },
};

const state = {
  role: "guest",
  tab: "login",
  selectedTrainerId: "tr_1",
  data: loadData(),
};

const el = {
  roleSelect: document.getElementById("roleSelect"),
  roleTitle: document.getElementById("roleTitle"),
  roleSubtitle: document.getElementById("roleSubtitle"),
  navTabs: document.getElementById("navTabs"),
  kpiGrid: document.getElementById("kpiGrid"),
  contentGrid: document.getElementById("contentGrid"),
};

init();

function init() {
  el.roleSelect.value = state.role;
  el.roleSelect.addEventListener("change", (event) => {
    state.role = event.target.value;
    state.tab = roleMeta[state.role].tabs[0].id;
    render();
  });

  render();
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return normalizeData(JSON.parse(raw));
    } catch (error) {
      console.warn("Storage parse failed, using seed", error);
    }
  }

  const today = formatDate(new Date());
  const yesterday = offsetDate(-1);
  const fiveDaysAgo = offsetDate(-5);

  return normalizeData({
    athletes: [
      { id: "ath_1", name: "Алина Смирнова", goal: "Снижение веса", status: "Стабильно" },
      { id: "ath_2", name: "Игорь Волков", goal: "Набор мышц", status: "Рост нагрузки" },
      { id: "ath_3", name: "Марина Кравцова", goal: "Выносливость", status: "Пауза 2 дня" },
    ],
    workouts: [
      {
        id: uid(),
        date: yesterday,
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        type: "Силовая",
        duration: 55,
        intensity: "Высокая",
        notes: "Нагрузка на ноги + кора",
        status: "submitted",
      },
      {
        id: uid(),
        date: today,
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        type: "Кардио",
        duration: 40,
        intensity: "Средняя",
        notes: "Интервальный бег",
        status: "planned",
      },
      {
        id: uid(),
        date: fiveDaysAgo,
        athleteId: "ath_2",
        athleteName: "Игорь Волков",
        type: "Силовая",
        duration: 70,
        intensity: "Высокая",
        notes: "Спина/грудь, прогресс по весам",
        status: "submitted",
      },
    ],
    measurements: [
      {
        id: uid(),
        date: fiveDaysAgo,
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        weight: 72.4,
        waist: 78,
        chest: 94,
        hips: 103,
      },
      {
        id: uid(),
        date: today,
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        weight: 71.8,
        waist: 77,
        chest: 93,
        hips: 102,
      },
    ],
    nutrition: [
      {
        id: uid(),
        date: yesterday,
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        calories: 1880,
        protein: 128,
        fat: 63,
        carbs: 190,
        water: 2.3,
        notes: "Без срывов, поздний ужин",
      },
      {
        id: uid(),
        date: today,
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        calories: 1760,
        protein: 132,
        fat: 58,
        carbs: 171,
        water: 2.6,
        notes: "Отличный режим",
      },
    ],
    users: [
      { id: "u1", name: "Алина Смирнова", role: "athlete", active: true, lastSeen: today },
      { id: "u2", name: "Игорь Волков", role: "athlete", active: true, lastSeen: yesterday },
      { id: "u3", name: "Сергей Громов", role: "trainer", active: true, lastSeen: today },
      { id: "u4", name: "Системный Админ", role: "admin", active: true, lastSeen: today },
    ],
    settings: {
      autoReminders: true,
      trainerDigest: true,
      strictReportMode: false,
    },
    publicAccounts: [
      {
        id: "acc_1",
        name: "Демо Пользователь",
        email: "demo@fitbridge.ru",
        password: "demo123",
        createdAt: today,
      },
    ],
    trainerCatalog: [
      {
        id: "tr_1",
        name: "Сергей Громов",
        specialization: "Силовой тренинг",
        experience: 9,
        rating: 4.9,
        price: 3200,
        clients: 84,
        city: "Москва",
        about:
          "Специализация на рекомпозиции тела, работе с техникой базовых упражнений и долгосрочной прогрессии нагрузки.",
        achievements: ["MS по пауэрлифтингу", "Сертификат FPA", "84 активных клиента"],
      },
      {
        id: "tr_2",
        name: "Екатерина Левина",
        specialization: "Снижение веса",
        experience: 7,
        rating: 4.8,
        price: 2800,
        clients: 110,
        city: "Санкт-Петербург",
        about:
          "Работает с мягкой адаптацией питания и контролем дефицита калорий без жестких ограничений и срывов.",
        achievements: ["Нутрициолог", "Топ-эксперт по LISS/HIIT", "110+ кейсов"],
      },
      {
        id: "tr_3",
        name: "Артём Краснов",
        specialization: "Функциональный фитнес",
        experience: 5,
        rating: 4.7,
        price: 2500,
        clients: 56,
        city: "Казань",
        about:
          "Комбинирует силовые и функциональные протоколы, развивает выносливость и снижает риск травм.",
        achievements: ["CrossFit L2", "Реабилитационный модуль", "56 активных клиентов"],
      },
    ],
    promotions: [
      {
        id: "promo_1",
        title: "Пробная неделя с тренером",
        details: "7 дней сопровождения, план питания и 2 проверки техники по видео.",
        discountLabel: "-30%",
        until: offsetDate(14),
      },
      {
        id: "promo_2",
        title: "Пакет 12 недель",
        details: "Полный цикл: тренировки, замеры, еженедельные корректировки плана.",
        discountLabel: "-20%",
        until: offsetDate(30),
      },
      {
        id: "promo_3",
        title: "Семейный тариф",
        details: "Подключите 2 аккаунта и получите бесплатный аудит питания на месяц.",
        discountLabel: "Бонус",
        until: offsetDate(21),
      },
    ],
  });
}

function normalizeData(data) {
  if (!data || typeof data !== "object") {
    return data;
  }
  const today = formatDate(new Date());
  if (!Array.isArray(data.publicAccounts)) data.publicAccounts = [];
  if (!Array.isArray(data.trainerCatalog)) data.trainerCatalog = [];
  if (!Array.isArray(data.promotions)) data.promotions = [];
  if (data.publicAccounts.length === 0) {
    data.publicAccounts.push({
      id: "acc_1",
      name: "Демо Пользователь",
      email: "demo@fitbridge.ru",
      password: "demo123",
      createdAt: today,
    });
  }
  if (data.trainerCatalog.length === 0) {
    data.trainerCatalog.push(
      {
        id: "tr_1",
        name: "Сергей Громов",
        specialization: "Силовой тренинг",
        experience: 9,
        rating: 4.9,
        price: 3200,
        clients: 84,
        city: "Москва",
        about:
          "Специализация на рекомпозиции тела, работе с техникой базовых упражнений и долгосрочной прогрессии нагрузки.",
        achievements: ["MS по пауэрлифтингу", "Сертификат FPA", "84 активных клиента"],
      },
      {
        id: "tr_2",
        name: "Екатерина Левина",
        specialization: "Снижение веса",
        experience: 7,
        rating: 4.8,
        price: 2800,
        clients: 110,
        city: "Санкт-Петербург",
        about:
          "Работает с мягкой адаптацией питания и контролем дефицита калорий без жестких ограничений и срывов.",
        achievements: ["Нутрициолог", "Топ-эксперт по LISS/HIIT", "110+ кейсов"],
      },
      {
        id: "tr_3",
        name: "Артём Краснов",
        specialization: "Функциональный фитнес",
        experience: 5,
        rating: 4.7,
        price: 2500,
        clients: 56,
        city: "Казань",
        about:
          "Комбинирует силовые и функциональные протоколы, развивает выносливость и снижает риск травм.",
        achievements: ["CrossFit L2", "Реабилитационный модуль", "56 активных клиентов"],
      }
    );
  }
  if (data.promotions.length === 0) {
    data.promotions.push(
      {
        id: "promo_1",
        title: "Пробная неделя с тренером",
        details: "7 дней сопровождения, план питания и 2 проверки техники по видео.",
        discountLabel: "-30%",
        until: offsetDate(14),
      },
      {
        id: "promo_2",
        title: "Пакет 12 недель",
        details: "Полный цикл: тренировки, замеры, еженедельные корректировки плана.",
        discountLabel: "-20%",
        until: offsetDate(30),
      },
      {
        id: "promo_3",
        title: "Семейный тариф",
        details: "Подключите 2 аккаунта и получите бесплатный аудит питания на месяц.",
        discountLabel: "Бонус",
        until: offsetDate(21),
      }
    );
  }
  if (!data.settings || typeof data.settings !== "object") {
    data.settings = {
      autoReminders: true,
      trainerDigest: true,
      strictReportMode: false,
    };
  }
  return data;
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
}

function render() {
  const meta = roleMeta[state.role];
  el.roleTitle.textContent = meta.title;
  el.roleSubtitle.textContent = meta.subtitle;

  if (!meta.tabs.some((tab) => tab.id === state.tab)) {
    state.tab = meta.tabs[0].id;
  }

  renderNav(meta.tabs);
  renderKpis();
  renderContent();
  bindDynamicHandlers();
}

function renderNav(tabs) {
  el.navTabs.innerHTML = tabs
    .map(
      (tab) =>
        `<button class="${tab.id === state.tab ? "active" : ""}" data-tab="${tab.id}">${tab.label}</button>`
    )
    .join("");

  el.navTabs.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = btn.dataset.tab;
      render();
    });
  });
}

function renderKpis() {
  const kpis = getKpisForRole();
  el.kpiGrid.innerHTML = kpis
    .map(
      (kpi) => `
      <article class="kpi">
        <h3>${kpi.label}</h3>
        <p>${kpi.value}</p>
      </article>
    `
    )
    .join("");
}

function getKpisForRole() {
  const today = formatDate(new Date());
  const thisWeek = getLastDaysSet(7);
  const thisMonthPrefix = today.slice(0, 7);

  if (state.role === "guest") {
    const trainers = state.data.trainerCatalog.length;
    const promotions = state.data.promotions.length;
    const avgRating = trainers
      ? (
          state.data.trainerCatalog.reduce((sum, trainer) => sum + Number(trainer.rating || 0), 0) / trainers
        ).toFixed(1)
      : "-";
    const registrations = state.data.publicAccounts.filter((acc) =>
      String(acc.createdAt || "").startsWith(thisMonthPrefix)
    ).length;

    return [
      { label: "Тренеров в каталоге", value: String(trainers) },
      { label: "Средний рейтинг", value: avgRating === "-" ? "-" : `${avgRating} / 5` },
      { label: "Активных акций", value: String(promotions) },
      { label: "Регистраций за месяц", value: String(registrations) },
    ];
  }

  if (state.role === "athlete") {
    const athleteId = "ath_1";
    const planned = state.data.workouts.filter(
      (w) => w.athleteId === athleteId && thisWeek.has(w.date)
    );
    const completed = planned.filter((w) => w.status === "submitted");
    const nutrition = state.data.nutrition.filter(
      (n) => n.athleteId === athleteId && thisWeek.has(n.date)
    );
    const avgCalories = nutrition.length
      ? Math.round(nutrition.reduce((acc, row) => acc + Number(row.calories || 0), 0) / nutrition.length)
      : 0;
    const lastWeight = latestByDate(state.data.measurements.filter((m) => m.athleteId === athleteId))
      ?.weight;
    const adherence = planned.length ? Math.round((completed.length / planned.length) * 100) : 0;

    return [
      { label: "Тренировок за 7 дней", value: String(completed.length) },
      { label: "Средние калории", value: avgCalories ? `${avgCalories} ккал` : "-" },
      { label: "Последний вес", value: lastWeight ? `${lastWeight} кг` : "-" },
      { label: "Соблюдение плана", value: `${adherence}%` },
    ];
  }

  if (state.role === "trainer") {
    const activeClients = state.data.athletes.length;
    const waitingReports = state.data.workouts.filter((w) => w.status === "submitted").length;
    const planned = state.data.workouts.filter((w) => thisWeek.has(w.date) && w.status === "planned").length;
    const uniqueReported = new Set(
      state.data.workouts.filter((w) => thisWeek.has(w.date) && w.status === "submitted").map((w) => w.athleteId)
    ).size;
    const engagement = activeClients ? Math.round((uniqueReported / activeClients) * 100) : 0;

    return [
      { label: "Активных клиентов", value: String(activeClients) },
      { label: "Отчетов на проверке", value: String(waitingReports) },
      { label: "Запланировано на неделю", value: String(planned) },
      { label: "Вовлеченность клиентов", value: `${engagement}%` },
    ];
  }

  const totalUsers = state.data.users.length;
  const activeToday = state.data.users.filter((u) => u.lastSeen === today).length;
  const reportsThisMonth =
    state.data.workouts.filter((w) => w.date.startsWith(thisMonthPrefix)).length +
    state.data.measurements.filter((m) => m.date.startsWith(thisMonthPrefix)).length +
    state.data.nutrition.filter((n) => n.date.startsWith(thisMonthPrefix)).length;
  const health = totalUsers ? Math.max(75, 100 - Math.round((reportsThisMonth / totalUsers) * 3)) : 100;

  return [
    { label: "Всего пользователей", value: String(totalUsers) },
    { label: "Онлайн сегодня", value: String(activeToday) },
    { label: "Отчетов в месяце", value: String(reportsThisMonth) },
    { label: "Стабильность системы", value: `${health}%` },
  ];
}

function renderContent() {
  const blocks = getBlocksForCurrentView();
  el.contentGrid.innerHTML = blocks.map(renderCard).join("");
}

function renderCard(block) {
  return `
    <article class="card ${block.span}">
      <h3>${block.title}</h3>
      ${block.lead ? `<p class="lead">${block.lead}</p>` : ""}
      ${block.body}
    </article>
  `;
}

function getBlocksForCurrentView() {
  if (state.role === "guest") return guestBlocks();
  if (state.role === "athlete") return athleteBlocks();
  if (state.role === "trainer") return trainerBlocks();
  return adminBlocks();
}

function guestBlocks() {
  if (state.tab === "login") {
    return [
      {
        span: "span-6",
        title: "Авторизация",
        lead: "Вход для существующих пользователей. Для MVP используется локальная проверка в браузере.",
        body: `
          <form id="publicLoginForm">
            <div>
              <label for="loginEmail">Email</label>
              <input id="loginEmail" name="email" type="email" placeholder="name@email.com" required />
            </div>
            <div>
              <label for="loginPassword">Пароль</label>
              <input id="loginPassword" name="password" type="password" placeholder="Введите пароль" required />
            </div>
            <button class="primary" type="submit">Войти</button>
            <button class="ghost" type="button" data-open-tab="register">Нет аккаунта? Зарегистрироваться</button>
          </form>
        `,
      },
      {
        span: "span-6",
        title: "Что доступно без входа",
        lead: "Гость может изучить платформу и выбрать тренера до регистрации.",
        body: `
          <ul class="list">
            <li><span>Каталог тренеров с фильтрами</span><span class="badge">Доступно</span></li>
            <li><span>Карточка тренера и условия сопровождения</span><span class="badge">Доступно</span></li>
            <li><span>Акции и специальные предложения</span><span class="badge warm">Обновляется</span></li>
          </ul>
          <p class="small">Демо-аккаунт: <strong>demo@fitbridge.ru</strong> / <strong>demo123</strong></p>
        `,
      },
    ];
  }

  if (state.tab === "register") {
    return [
      {
        span: "span-7",
        title: "Регистрация",
        lead: "Создайте аккаунт за минуту и подберите тренера под свою цель.",
        body: `
          <form id="publicRegisterForm">
            <div class="two-cols">
              <div>
                <label for="regName">Имя</label>
                <input id="regName" name="name" type="text" required />
              </div>
              <div>
                <label for="regGoal">Цель</label>
                <input id="regGoal" name="goal" type="text" placeholder="Похудение, набор мышц..." required />
              </div>
            </div>
            <div class="two-cols">
              <div>
                <label for="regEmail">Email</label>
                <input id="regEmail" name="email" type="email" required />
              </div>
              <div>
                <label for="regPassword">Пароль</label>
                <input id="regPassword" name="password" type="password" minlength="6" required />
              </div>
            </div>
            <button class="primary" type="submit">Создать аккаунт</button>
          </form>
        `,
      },
      {
        span: "span-5",
        title: "После регистрации",
        lead: "Что происходит дальше.",
        body: `
          <ul class="list">
            <li><span>Выбор тренера из каталога</span><span class="badge">Шаг 1</span></li>
            <li><span>Стартовый бриф и первичные замеры</span><span class="badge">Шаг 2</span></li>
            <li><span>Индивидуальный план на 7 дней</span><span class="badge">Шаг 3</span></li>
          </ul>
        `,
      },
    ];
  }

  if (state.tab === "catalog") {
    const selectedTrainer =
      state.data.trainerCatalog.find((trainer) => trainer.id === state.selectedTrainerId) ||
      state.data.trainerCatalog[0];
    return [
      {
        span: "span-7",
        title: "Каталог тренеров",
        lead: "Выберите специалиста по цели, стажу и стоимости сопровождения.",
        body: renderTrainerCatalog(),
      },
      {
        span: "span-5",
        title: "Информация о тренере",
        lead: selectedTrainer
          ? `${selectedTrainer.name} • ${selectedTrainer.specialization}`
          : "Выберите тренера в каталоге.",
        body: selectedTrainer ? renderTrainerProfile(selectedTrainer) : `<p class="small">Нет данных.</p>`,
      },
    ];
  }

  return [
    {
      span: "span-8",
      title: "Текущие акции",
      lead: "Спецпредложения доступны сразу, даже без регистрации.",
      body: renderPromotions(),
    },
    {
      span: "span-4",
      title: "Почему сейчас",
      lead: "Причины начать с пробного периода.",
      body: `
        <ul class="list">
          <li><span>Быстрый старт без подписки</span><span class="badge">0% риска</span></li>
          <li><span>Индивидуальная настройка калорий и БЖУ</span><span class="badge">Персонально</span></li>
          <li><span>Сопровождение и обратная связь тренера</span><span class="badge warm">Ежедневно</span></li>
        </ul>
      `,
    },
  ];
}

function athleteBlocks() {
  const athleteId = "ath_1";
  const athleteName = "Алина Смирнова";
  const workouts = state.data.workouts
    .filter((w) => w.athleteId === athleteId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const nutrition = state.data.nutrition
    .filter((n) => n.athleteId === athleteId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const measurements = state.data.measurements
    .filter((m) => m.athleteId === athleteId)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (state.tab === "dashboard") {
    return [
      {
        span: "span-4",
        title: "Сегодняшний фокус",
        lead: "Короткая цель дня для поддержки дисциплины.",
        body: `
          <div class="helper">Сделайте 8 000+ шагов, закройте дневную норму белка и внесите отчет до 21:00.</div>
        `,
      },
      {
        span: "span-8",
        title: "Ближайшие тренировки",
        lead: "План от тренера и статус выполнения.",
        body: renderWorkoutList(workouts.slice(0, 6)),
      },
      {
        span: "span-6",
        title: "Последние замеры",
        lead: "Прогресс по антропометрии за последние недели.",
        body: renderMeasurementLog(measurements.slice(0, 5)),
      },
      {
        span: "span-6",
        title: "Питание за последние дни",
        lead: "Калории и макроэлементы для контроля режима.",
        body: renderNutritionLog(nutrition.slice(0, 5)),
      },
    ];
  }

  if (state.tab === "workouts") {
    return [
      {
        span: "span-5",
        title: "Отчет по тренировке",
        lead: `Заполните отчет сразу после сессии. Клиент: ${athleteName}.`,
        body: `
          <form id="workoutForm">
            <div class="two-cols">
              <div>
                <label for="wDate">Дата</label>
                <input id="wDate" name="date" type="date" value="${formatDate(new Date())}" required />
              </div>
              <div>
                <label for="wType">Тип тренировки</label>
                <input id="wType" name="type" type="text" placeholder="Силовая, кардио..." required />
              </div>
            </div>
            <div class="two-cols">
              <div>
                <label for="wDuration">Длительность, мин</label>
                <input id="wDuration" name="duration" type="number" min="5" max="240" required />
              </div>
              <div>
                <label for="wIntensity">Интенсивность</label>
                <select id="wIntensity" name="intensity">
                  <option>Низкая</option>
                  <option selected>Средняя</option>
                  <option>Высокая</option>
                </select>
              </div>
            </div>
            <div>
              <label for="wNotes">Комментарий</label>
              <textarea id="wNotes" name="notes" rows="3" placeholder="Самочувствие, пульс, сложности..."></textarea>
            </div>
            <button class="primary" type="submit">Отправить отчет</button>
          </form>
        `,
      },
      {
        span: "span-7",
        title: "Журнал тренировок",
        lead: "История всех сессий и планов.",
        body: renderWorkoutLog(workouts),
      },
    ];
  }

  if (state.tab === "measurements") {
    const latest = measurements[0];
    return [
      {
        span: "span-5",
        title: "Добавить замеры",
        lead: "Заполняйте раз в 7-10 дней в одинаковых условиях.",
        body: `
          <form id="measurementForm">
            <div class="two-cols">
              <div>
                <label for="mDate">Дата</label>
                <input id="mDate" name="date" type="date" value="${formatDate(new Date())}" required />
              </div>
              <div>
                <label for="mWeight">Вес, кг</label>
                <input id="mWeight" name="weight" type="number" step="0.1" min="20" max="300" required />
              </div>
            </div>
            <div class="two-cols">
              <div>
                <label for="mWaist">Талия, см</label>
                <input id="mWaist" name="waist" type="number" step="0.1" min="30" max="200" required />
              </div>
              <div>
                <label for="mChest">Грудь, см</label>
                <input id="mChest" name="chest" type="number" step="0.1" min="30" max="200" required />
              </div>
            </div>
            <div>
              <label for="mHips">Бедра, см</label>
              <input id="mHips" name="hips" type="number" step="0.1" min="30" max="220" required />
            </div>
            <button class="primary" type="submit">Сохранить замеры</button>
          </form>
        `,
      },
      {
        span: "span-7",
        title: "История замеров",
        lead: latest
          ? `Последний вес: ${latest.weight} кг, талия: ${latest.waist} см (${latest.date}).`
          : "Пока нет замеров.",
        body: renderMeasurementLog(measurements),
      },
    ];
  }

  const avgCalories =
    nutrition.length > 0
      ? Math.round(nutrition.reduce((sum, row) => sum + Number(row.calories || 0), 0) / nutrition.length)
      : 0;
  return [
    {
      span: "span-5",
      title: "Отчет по питанию",
      lead: "Ежедневная фиксация калорий и БЖУ ускоряет точность рекомендаций тренера.",
      body: `
        <form id="nutritionForm">
          <div class="two-cols">
            <div>
              <label for="nDate">Дата</label>
              <input id="nDate" name="date" type="date" value="${formatDate(new Date())}" required />
            </div>
            <div>
              <label for="nCalories">Калории</label>
              <input id="nCalories" name="calories" type="number" min="500" max="7000" required />
            </div>
          </div>
          <div class="two-cols">
            <div>
              <label for="nProtein">Белки, г</label>
              <input id="nProtein" name="protein" type="number" min="0" max="500" required />
            </div>
            <div>
              <label for="nFat">Жиры, г</label>
              <input id="nFat" name="fat" type="number" min="0" max="300" required />
            </div>
          </div>
          <div class="two-cols">
            <div>
              <label for="nCarbs">Углеводы, г</label>
              <input id="nCarbs" name="carbs" type="number" min="0" max="700" required />
            </div>
            <div>
              <label for="nWater">Вода, л</label>
              <input id="nWater" name="water" type="number" step="0.1" min="0" max="10" required />
            </div>
          </div>
          <div>
            <label for="nNotes">Комментарий</label>
            <textarea id="nNotes" name="notes" rows="2" placeholder="Аппетит, самочувствие, отклонения..."></textarea>
          </div>
          <button class="primary" type="submit">Сохранить питание</button>
        </form>
      `,
    },
    {
      span: "span-7",
      title: "Лог питания",
      lead: avgCalories ? `Среднее значение за период: ${avgCalories} ккал.` : "Пока нет записей.",
      body: renderNutritionLog(nutrition),
    },
  ];
}

function trainerBlocks() {
  const workouts = [...state.data.workouts].sort((a, b) => b.date.localeCompare(a.date));
  const recentSubmitted = workouts.filter((w) => w.status === "submitted").slice(0, 8);

  if (state.tab === "dashboard") {
    return [
      {
        span: "span-7",
        title: "Поток активности клиентов",
        lead: "Последние отчеты, требующие проверки и обратной связи.",
        body: renderWorkoutLog(recentSubmitted),
      },
      {
        span: "span-5",
        title: "Фокус недели",
        lead: "Оперативные точки контроля для всей группы.",
        body: `
          <ul class="list">
            <li><span>Контроль питания у клиентов с целью "снижение веса"</span><span class="badge warm">Высокий приоритет</span></li>
            <li><span>Проверка техники в базовых упражнениях</span><span class="badge">В процессе</span></li>
            <li><span>Подтверждение планов на выходные</span><span class="badge">План</span></li>
          </ul>
        `,
      },
    ];
  }

  if (state.tab === "clients") {
    return [
      {
        span: "span-6",
        title: "Список клиентов",
        lead: "Статус и цель каждого спортсмена.",
        body: `
          <ul class="list">
            ${state.data.athletes
              .map(
                (a) => `
                  <li>
                    <span><strong>${safe(a.name)}</strong><br /><span class="small">${safe(a.goal)}</span></span>
                    <span class="badge">${safe(a.status)}</span>
                  </li>
                `
              )
              .join("")}
          </ul>
        `,
      },
      {
        span: "span-6",
        title: "Последние замеры клиентов",
        lead: "Быстрая сверка ключевых параметров.",
        body: renderMeasurementLog([...state.data.measurements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10)),
      },
    ];
  }

  if (state.tab === "planning") {
    return [
      {
        span: "span-5",
        title: "Назначить тренировку",
        lead: "Создайте план, который клиент увидит в личном кабинете.",
        body: `
          <form id="planForm">
            <div>
              <label for="pAthlete">Клиент</label>
              <select id="pAthlete" name="athleteId">
                ${state.data.athletes
                  .map((a) => `<option value="${a.id}">${safe(a.name)}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="two-cols">
              <div>
                <label for="pDate">Дата</label>
                <input id="pDate" name="date" type="date" value="${formatDate(new Date())}" required />
              </div>
              <div>
                <label for="pDuration">Длительность, мин</label>
                <input id="pDuration" name="duration" type="number" min="10" max="240" required />
              </div>
            </div>
            <div>
              <label for="pType">Тип тренировки</label>
              <input id="pType" name="type" type="text" placeholder="Силовая, функциональная..." required />
            </div>
            <div>
              <label for="pNotes">Комментарий тренера</label>
              <textarea id="pNotes" name="notes" rows="3" placeholder="Техника, темп, ограничения..."></textarea>
            </div>
            <button class="primary" type="submit">Добавить в план</button>
          </form>
        `,
      },
      {
        span: "span-7",
        title: "План на ближайшие дни",
        lead: "Все назначенные сессии со статусом выполнения.",
        body: renderWorkoutLog(workouts.slice(0, 14)),
      },
    ];
  }

  return [
    {
      span: "span-8",
      title: "Проверка отчетов",
      lead: "Единый журнал: тренировки, питание и замеры.",
      body: renderUnifiedReports(),
    },
    {
      span: "span-4",
      title: "Рекомендации к ревью",
      lead: "Мини-чеклист перед отправкой обратной связи.",
      body: `
        <ul class="list">
          <li><span>Сверить нагрузку с целями микроцикла</span><span class="badge">Шаг 1</span></li>
          <li><span>Оценить динамику веса и объёмов</span><span class="badge">Шаг 2</span></li>
          <li><span>Сопоставить калории с самочувствием</span><span class="badge">Шаг 3</span></li>
        </ul>
      `,
    },
  ];
}

function adminBlocks() {
  if (state.tab === "dashboard") {
    return [
      {
        span: "span-7",
        title: "Сводка по роли и активности",
        lead: "Распределение пользователей по платформе.",
        body: renderRoleDistribution(),
      },
      {
        span: "span-5",
        title: "Контроль качества данных",
        lead: "Частота заполнения отчетов и оперативность отклика.",
        body: `
          <ul class="list">
            <li><span>Доля клиентов с отчетом за 3 дня</span><span class="badge">${calcRecentReportCoverage()}%</span></li>
            <li><span>Среднее число отчетов на клиента</span><span class="badge">${averageReportsPerAthlete()}</span></li>
            <li><span>Нагрузка на тренеров</span><span class="badge warm">${trainerLoadLabel()}</span></li>
          </ul>
        `,
      },
    ];
  }

  if (state.tab === "users") {
    return [
      {
        span: "span-5",
        title: "Добавить пользователя",
        lead: "Создание аккаунтов спортсменов, тренеров и администраторов.",
        body: `
          <form id="userForm">
            <div>
              <label for="uName">Имя</label>
              <input id="uName" name="name" type="text" required />
            </div>
            <div>
              <label for="uRole">Роль</label>
              <select id="uRole" name="role">
                <option value="athlete">Спортсмен</option>
                <option value="trainer">Тренер</option>
                <option value="admin">Администратор</option>
              </select>
            </div>
            <button class="primary" type="submit">Создать пользователя</button>
          </form>
        `,
      },
      {
        span: "span-7",
        title: "Реестр пользователей",
        lead: "Статус активности и роль.",
        body: renderUsersTable(),
      },
    ];
  }

  if (state.tab === "analytics") {
    return [
      {
        span: "span-12",
        title: "Аналитика отчетности",
        lead: "Быстрая визуализация по типам отчетов.",
        body: renderAnalyticsBars(),
      },
    ];
  }

  return [
    {
      span: "span-8",
      title: "Настройки платформы",
      lead: "Базовые системные переключатели.",
      body: `
        <form id="settingsForm">
          <label class="inline"><input type="checkbox" name="autoReminders" ${
            state.data.settings.autoReminders ? "checked" : ""
          } /> Автоматические напоминания клиентам</label>
          <label class="inline"><input type="checkbox" name="trainerDigest" ${
            state.data.settings.trainerDigest ? "checked" : ""
          } /> Ежедневный дайджест тренеру</label>
          <label class="inline"><input type="checkbox" name="strictReportMode" ${
            state.data.settings.strictReportMode ? "checked" : ""
          } /> Строгий режим отчётности (без пропусков)</label>
          <button class="primary" type="submit">Сохранить настройки</button>
        </form>
      `,
    },
    {
      span: "span-4",
      title: "Системные заметки",
      lead: "Что важно при следующем релизе.",
      body: `
        <div class="helper">
          Подключить авторизацию, серверную БД, медиа-файлы прогресса и push-уведомления.
        </div>
      `,
    },
  ];
}

function bindDynamicHandlers() {
  document.querySelectorAll("[data-open-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      state.tab = String(button.dataset.openTab || "login");
      render();
    });
  });

  const publicLoginForm = document.getElementById("publicLoginForm");
  if (publicLoginForm) {
    publicLoginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(publicLoginForm);
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const password = String(fd.get("password") || "");
      const found = state.data.publicAccounts.find(
        (account) => account.email.toLowerCase() === email && account.password === password
      );
      if (!found) {
        flash("Неверный email или пароль.", true);
        return;
      }
      flash(`Успешный вход, ${found.name}. Вы можете выбрать роль в правом верхнем углу.`);
      state.role = "athlete";
      state.tab = "dashboard";
      el.roleSelect.value = "athlete";
      render();
    });
  }

  const publicRegisterForm = document.getElementById("publicRegisterForm");
  if (publicRegisterForm) {
    publicRegisterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(publicRegisterForm);
      const name = String(fd.get("name") || "").trim();
      const goal = String(fd.get("goal") || "").trim();
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const password = String(fd.get("password") || "");
      if (!name || !goal || !email || password.length < 6) {
        flash("Проверьте поля формы регистрации.", true);
        return;
      }
      if (state.data.publicAccounts.some((account) => account.email.toLowerCase() === email)) {
        flash("Пользователь с таким email уже существует.", true);
        return;
      }

      state.data.publicAccounts.push({
        id: uid(),
        name,
        goal,
        email,
        password,
        createdAt: formatDate(new Date()),
      });
      saveData();
      flash("Регистрация завершена. Теперь можно войти.");
      state.tab = "login";
      render();
    });
  }

  document.querySelectorAll("[data-select-trainer]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedTrainerId = String(button.dataset.selectTrainer || "");
      render();
    });
  });

  const workoutForm = document.getElementById("workoutForm");
  if (workoutForm) {
    workoutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(workoutForm);
      state.data.workouts.push({
        id: uid(),
        date: String(fd.get("date")),
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        type: String(fd.get("type")),
        duration: Number(fd.get("duration")),
        intensity: String(fd.get("intensity")),
        notes: String(fd.get("notes") || ""),
        status: "submitted",
      });
      saveData();
      flash("Отчёт по тренировке сохранён.");
      render();
    });
  }

  const measurementForm = document.getElementById("measurementForm");
  if (measurementForm) {
    measurementForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(measurementForm);
      state.data.measurements.push({
        id: uid(),
        date: String(fd.get("date")),
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        weight: Number(fd.get("weight")),
        waist: Number(fd.get("waist")),
        chest: Number(fd.get("chest")),
        hips: Number(fd.get("hips")),
      });
      saveData();
      flash("Замеры сохранены.");
      render();
    });
  }

  const nutritionForm = document.getElementById("nutritionForm");
  if (nutritionForm) {
    nutritionForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(nutritionForm);
      state.data.nutrition.push({
        id: uid(),
        date: String(fd.get("date")),
        athleteId: "ath_1",
        athleteName: "Алина Смирнова",
        calories: Number(fd.get("calories")),
        protein: Number(fd.get("protein")),
        fat: Number(fd.get("fat")),
        carbs: Number(fd.get("carbs")),
        water: Number(fd.get("water")),
        notes: String(fd.get("notes") || ""),
      });
      saveData();
      flash("Отчет по питанию сохранён.");
      render();
    });
  }

  const planForm = document.getElementById("planForm");
  if (planForm) {
    planForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(planForm);
      const athleteId = String(fd.get("athleteId"));
      const athlete = state.data.athletes.find((a) => a.id === athleteId);
      state.data.workouts.push({
        id: uid(),
        date: String(fd.get("date")),
        athleteId,
        athleteName: athlete ? athlete.name : "Неизвестный клиент",
        type: String(fd.get("type")),
        duration: Number(fd.get("duration")),
        intensity: "Средняя",
        notes: String(fd.get("notes") || ""),
        status: "planned",
      });
      saveData();
      flash("Тренировка добавлена в план.");
      render();
    });
  }

  const userForm = document.getElementById("userForm");
  if (userForm) {
    userForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(userForm);
      const name = String(fd.get("name") || "").trim();
      const role = String(fd.get("role"));
      if (!name) {
        flash("Введите имя пользователя.", true);
        return;
      }
      state.data.users.push({
        id: uid(),
        name,
        role,
        active: true,
        lastSeen: formatDate(new Date()),
      });
      if (role === "athlete") {
        state.data.athletes.push({
          id: uid(),
          name,
          goal: "Новая цель",
          status: "Новый клиент",
        });
      }
      saveData();
      flash("Пользователь создан.");
      render();
    });
  }

  const settingsForm = document.getElementById("settingsForm");
  if (settingsForm) {
    settingsForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(settingsForm);
      state.data.settings.autoReminders = fd.get("autoReminders") === "on";
      state.data.settings.trainerDigest = fd.get("trainerDigest") === "on";
      state.data.settings.strictReportMode = fd.get("strictReportMode") === "on";
      saveData();
      flash("Настройки обновлены.");
      render();
    });
  }
}

function renderTrainerCatalog() {
  if (!state.data.trainerCatalog.length) {
    return `<p class="small">Каталог тренеров пока пуст.</p>`;
  }

  return `
    <div class="trainer-grid">
      ${state.data.trainerCatalog
        .map((trainer) => {
          const activeClass = trainer.id === state.selectedTrainerId ? "trainer-card active" : "trainer-card";
          return `
            <article class="${activeClass}">
              <div class="inline" style="justify-content:space-between;">
                <strong>${safe(trainer.name)}</strong>
                <span class="badge">${safe(String(trainer.rating))}</span>
              </div>
              <p class="small">${safe(trainer.specialization)} • ${safe(trainer.city)}</p>
              <p class="small">Опыт: ${safe(String(trainer.experience))} лет • Клиентов: ${safe(
                String(trainer.clients)
              )}</p>
              <div class="trainer-price">${safe(String(trainer.price))} ₽ / мес</div>
              <button class="ghost" type="button" data-select-trainer="${trainer.id}">Подробнее</button>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderTrainerProfile(trainer) {
  const achievements = Array.isArray(trainer.achievements) ? trainer.achievements : [];
  return `
    <div class="profile-box">
      <p><strong>${safe(trainer.name)}</strong></p>
      <p class="small">${safe(trainer.about)}</p>
      <ul class="list">
        ${achievements.map((item) => `<li><span>${safe(item)}</span><span class="badge">✓</span></li>`).join("")}
      </ul>
      <div class="helper">Стоимость сопровождения: ${safe(String(trainer.price))} ₽/мес. Рейтинг ${safe(
        String(trainer.rating)
      )}/5.</div>
      <button class="primary" type="button" data-open-tab="register">Выбрать тренера и зарегистрироваться</button>
    </div>
  `;
}

function renderPromotions() {
  if (!state.data.promotions.length) {
    return `<p class="small">Сейчас нет активных предложений.</p>`;
  }
  return `
    <div class="promo-grid">
      ${state.data.promotions
        .map(
          (promo) => `
            <article class="promo-card">
              <div class="inline" style="justify-content:space-between;">
                <strong>${safe(promo.title)}</strong>
                <span class="badge warm">${safe(promo.discountLabel)}</span>
              </div>
              <p class="small">${safe(promo.details)}</p>
              <p class="small">Действует до ${safe(promo.until)}</p>
              <button class="ghost" type="button" data-open-tab="register">Участвовать</button>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderWorkoutList(rows) {
  if (!rows.length) {
    return `<p class="small">Нет запланированных тренировок.</p>`;
  }

  return `
    <ul class="list">
      ${rows
        .map(
          (row) => `
            <li>
              <span><strong>${safe(row.type)}</strong><br /><span class="small">${safe(row.athleteName)} • ${
                row.duration
              } мин • ${safe(row.date)}</span></span>
              <span class="badge ${row.status === "planned" ? "" : "warm"}">${
                row.status === "planned" ? "План" : "Отчет"
              }</span>
            </li>
          `
        )
        .join("")}
    </ul>
  `;
}

function renderWorkoutLog(rows) {
  if (!rows.length) {
    return `<p class="small">Пока нет тренировок в журнале.</p>`;
  }

  return `
    <div class="log">
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Тип</th>
            <th>Мин</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  <td>${safe(row.date)}</td>
                  <td>${safe(row.athleteName)}</td>
                  <td>${safe(row.type)}</td>
                  <td>${safe(String(row.duration))}</td>
                  <td>${row.status === "planned" ? "План" : "Отчет"}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderMeasurementLog(rows) {
  if (!rows.length) {
    return `<p class="small">Нет данных по замерам.</p>`;
  }

  return `
    <div class="log">
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Вес</th>
            <th>Талия</th>
            <th>Грудь</th>
            <th>Бёдра</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  <td>${safe(row.date)}</td>
                  <td>${safe(row.athleteName)}</td>
                  <td>${safe(String(row.weight))}</td>
                  <td>${safe(String(row.waist))}</td>
                  <td>${safe(String(row.chest))}</td>
                  <td>${safe(String(row.hips))}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderNutritionLog(rows) {
  if (!rows.length) {
    return `<p class="small">Нет отчетов по питанию.</p>`;
  }

  return `
    <div class="log">
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Ккал</th>
            <th>Б/Ж/У</th>
            <th>Вода, л</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  <td>${safe(row.date)}</td>
                  <td>${safe(row.athleteName)}</td>
                  <td>${safe(String(row.calories))}</td>
                  <td>${safe(String(row.protein))}/${safe(String(row.fat))}/${safe(String(row.carbs))}</td>
                  <td>${safe(String(row.water))}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderUnifiedReports() {
  const rows = [];
  state.data.workouts.forEach((w) => {
    rows.push({
      date: w.date,
      athleteName: w.athleteName,
      type: "Тренировка",
      details: `${w.type}, ${w.duration} мин, ${w.intensity}`,
    });
  });
  state.data.measurements.forEach((m) => {
    rows.push({
      date: m.date,
      athleteName: m.athleteName,
      type: "Замеры",
      details: `Вес ${m.weight} кг, талия ${m.waist} см`,
    });
  });
  state.data.nutrition.forEach((n) => {
    rows.push({
      date: n.date,
      athleteName: n.athleteName,
      type: "Питание",
      details: `${n.calories} ккал, БЖУ ${n.protein}/${n.fat}/${n.carbs}`,
    });
  });

  rows.sort((a, b) => b.date.localeCompare(a.date));

  return `
    <div class="log">
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Тип</th>
            <th>Детали</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .slice(0, 24)
            .map(
              (row) => `
                <tr>
                  <td>${safe(row.date)}</td>
                  <td>${safe(row.athleteName)}</td>
                  <td>${safe(row.type)}</td>
                  <td>${safe(row.details)}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderUsersTable() {
  return `
    <div class="log">
      <table>
        <thead>
          <tr>
            <th>Имя</th>
            <th>Роль</th>
            <th>Статус</th>
            <th>Последний вход</th>
          </tr>
        </thead>
        <tbody>
          ${state.data.users
            .map(
              (user) => `
                <tr>
                  <td>${safe(user.name)}</td>
                  <td>${safe(localizedRole(user.role))}</td>
                  <td>${user.active ? "Активен" : "Отключён"}</td>
                  <td>${safe(user.lastSeen)}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderRoleDistribution() {
  const counts = {
    athlete: state.data.users.filter((u) => u.role === "athlete").length,
    trainer: state.data.users.filter((u) => u.role === "trainer").length,
    admin: state.data.users.filter((u) => u.role === "admin").length,
  };
  const total = Object.values(counts).reduce((acc, n) => acc + n, 0) || 1;

  return `
    <ul class="list">
      <li>
        <span>Спортсмены</span>
        <span class="badge">${counts.athlete} (${Math.round((counts.athlete / total) * 100)}%)</span>
      </li>
      <li>
        <span>Тренеры</span>
        <span class="badge">${counts.trainer} (${Math.round((counts.trainer / total) * 100)}%)</span>
      </li>
      <li>
        <span>Администраторы</span>
        <span class="badge">${counts.admin} (${Math.round((counts.admin / total) * 100)}%)</span>
      </li>
    </ul>
  `;
}

function renderAnalyticsBars() {
  const workouts = state.data.workouts.length;
  const measurements = state.data.measurements.length;
  const nutrition = state.data.nutrition.length;
  const max = Math.max(workouts, measurements, nutrition, 1);
  const items = [
    { label: "Тренировки", value: workouts, color: "#0f766e" },
    { label: "Замеры", value: measurements, color: "#c2410c" },
    { label: "Питание", value: nutrition, color: "#15803d" },
  ];

  return `
    ${items
      .map(
        (item) => `
          <div style="margin-bottom:10px;">
            <div class="inline" style="justify-content:space-between;">
              <strong>${item.label}</strong>
              <span class="small">${item.value}</span>
            </div>
            <div style="height:14px; border-radius:99px; background:#e6ebe3; overflow:hidden; margin-top:6px;">
              <div style="height:100%; width:${Math.round((item.value / max) * 100)}%; background:${item.color};"></div>
            </div>
          </div>
        `
      )
      .join("")}
  `;
}

function calcRecentReportCoverage() {
  const recent = getLastDaysSet(3);
  const athletes = state.data.athletes.length || 1;
  const reported = new Set(
    [
      ...state.data.workouts.filter((w) => recent.has(w.date)).map((w) => w.athleteId),
      ...state.data.measurements.filter((m) => recent.has(m.date)).map((m) => m.athleteId),
      ...state.data.nutrition.filter((n) => recent.has(n.date)).map((n) => n.athleteId),
    ].filter(Boolean)
  ).size;
  return Math.round((reported / athletes) * 100);
}

function averageReportsPerAthlete() {
  const athletes = state.data.athletes.length || 1;
  const total = state.data.workouts.length + state.data.measurements.length + state.data.nutrition.length;
  return (total / athletes).toFixed(1);
}

function trainerLoadLabel() {
  const trainers = state.data.users.filter((u) => u.role === "trainer").length || 1;
  const athletes = state.data.athletes.length;
  const perTrainer = athletes / trainers;
  if (perTrainer > 20) return "Критическая";
  if (perTrainer > 12) return "Высокая";
  if (perTrainer > 6) return "Рабочая";
  return "Комфортная";
}

function latestByDate(rows) {
  return [...rows].sort((a, b) => b.date.localeCompare(a.date))[0];
}

function flash(message, isError = false) {
  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.position = "fixed";
  toast.style.right = "18px";
  toast.style.bottom = "18px";
  toast.style.zIndex = "1000";
  toast.style.padding = "10px 14px";
  toast.style.borderRadius = "12px";
  toast.style.border = isError ? "1px solid #f2a6a6" : "1px solid #9ecbc6";
  toast.style.background = isError ? "#fff1f1" : "#ebf8f6";
  toast.style.color = isError ? "#9f2f2f" : "#0f5f58";
  toast.style.boxShadow = "0 10px 30px rgba(34,34,34,.2)";
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity .25s ease";
  }, 1700);
  setTimeout(() => toast.remove(), 2100);
}

function localizedRole(role) {
  if (role === "guest") return "Гость";
  if (role === "athlete") return "Спортсмен";
  if (role === "trainer") return "Тренер";
  if (role === "admin") return "Администратор";
  return role;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function offsetDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

function getLastDaysSet(days) {
  const set = new Set();
  for (let i = 0; i < days; i += 1) {
    set.add(offsetDate(-i));
  }
  return set;
}

function uid() {
  return `${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
}

function safe(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
