(() => {
  'use strict';

  const APP_VERSION = '1.3.0';
  const STORAGE_KEY = 'forma.state.v1';
  const DRAFT_KEY = 'forma.active.v1';
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const MAX_EXERCISE_IMAGE_LENGTH = 180000;
  const MIN_PAST_DURATION_MIN = 1;
  const MAX_PAST_DURATION_MIN = 600;

  const DEFAULT_SETTINGS = Object.freeze({
    theme: 'system',
    restSeconds: 90,
    weeklyGoal: 3,
    sound: true,
    vibration: true
  });

  const MUSCLES = {
    chest: 'Грудь',
    back: 'Спина',
    shoulders: 'Плечи',
    legs: 'Ноги',
    arms: 'Руки',
    core: 'Пресс',
    other: 'Другое'
  };
  const MUSCLE_ORDER = ['chest', 'back', 'shoulders', 'legs', 'arms', 'core'];

  const MONTHS_NOM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

  const ICONS = {
    dumbbell: '<path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11"/>',
    home: '<path d="M3 10.8 12 3l9 7.8"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-5.5h5V21"/>',
    history: '<path d="M3.2 12a8.8 8.8 0 1 0 2.6-6.2L3 8.5"/><path d="M3 3.5v5h5"/><path d="M12 7.5V12l3 1.8"/>',
    chart: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h9M17 18h3"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
    moon: '<path d="M20.8 13.2A8.8 8.8 0 1 1 10.8 3.2a7 7 0 0 0 10 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/>',
    more: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 21h16"/>',
    refresh: '<path d="M3.5 12a8.5 8.5 0 0 1 14.4-6.1L21 9"/><path d="M21 4v5h-5"/><path d="M20.5 12a8.5 8.5 0 0 1-14.4 6.1L3 15"/><path d="M3 20v-5h5"/>',
    smartphone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m5 12 7 7 7-7"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>',
    zap: '<path d="M13 2 4.5 13H11l-1 9 9-12h-6.4z"/>',
    flame: '<path d="M12 22c4 0 7-2.6 7-6.4 0-2.7-1.6-4.5-3.2-5.8-.4 2-1.4 3.1-2.4 3.6C14 9.1 12 5.5 8.7 2c.5 4.1-3.7 7.5-3.7 13.3C5 19.2 8.1 22 12 22z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.2"/>',
    activity: '<path d="M3 12h4l2.5-7 4.5 14 2.5-7H21"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L6 21"/>',
    camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>'
  };

  const EXERCISES = [
    ['bench-press', 'Жим штанги лёжа', 'chest', 'Штанга'],
    ['incline-db-press', 'Жим гантелей на наклонной', 'chest', 'Гантели'],
    ['db-bench-press', 'Жим гантелей лёжа', 'chest', 'Гантели'],
    ['machine-chest-press', 'Жим в тренажёре', 'chest', 'Тренажёр'],
    ['push-ups', 'Отжимания', 'chest', 'Свой вес'],
    ['cable-fly', 'Сведения в кроссовере', 'chest', 'Блок'],
    ['deadlift', 'Становая тяга', 'back', 'Штанга'],
    ['pull-ups', 'Подтягивания', 'back', 'Свой вес'],
    ['bent-over-row', 'Тяга штанги в наклоне', 'back', 'Штанга'],
    ['one-arm-db-row', 'Тяга гантели одной рукой', 'back', 'Гантели'],
    ['lat-pulldown', 'Тяга верхнего блока', 'back', 'Блок'],
    ['seated-cable-row', 'Горизонтальная тяга', 'back', 'Блок'],
    ['hyperextension', 'Гиперэкстензия', 'back', 'Свой вес'],
    ['overhead-press', 'Жим штанги стоя', 'shoulders', 'Штанга'],
    ['seated-shoulder-press', 'Жим гантелей сидя', 'shoulders', 'Гантели'],
    ['lateral-raises', 'Махи гантелями в стороны', 'shoulders', 'Гантели'],
    ['rear-delt-fly', 'Разведения на заднюю дельту', 'shoulders', 'Гантели'],
    ['face-pull', 'Тяга к лицу', 'shoulders', 'Блок'],
    ['squat', 'Приседания со штангой', 'legs', 'Штанга'],
    ['front-squat', 'Фронтальные приседания', 'legs', 'Штанга'],
    ['leg-press', 'Жим ногами', 'legs', 'Тренажёр'],
    ['lunges', 'Выпады с гантелями', 'legs', 'Гантели'],
    ['bodyweight-squat', 'Приседания с собственным весом', 'legs', 'Свой вес'],
    ['romanian-deadlift', 'Румынская тяга', 'legs', 'Штанга'],
    ['leg-extension', 'Разгибания ног', 'legs', 'Тренажёр'],
    ['leg-curl', 'Сгибания ног', 'legs', 'Тренажёр'],
    ['calf-raise', 'Подъёмы на носки', 'legs', 'Тренажёр'],
    ['glute-bridge', 'Ягодичный мостик', 'legs', 'Свой вес'],
    ['barbell-curl', 'Подъём штанги на бицепс', 'arms', 'Штанга'],
    ['db-curl', 'Сгибания рук с гантелями', 'arms', 'Гантели'],
    ['hammer-curl', 'Молотковые сгибания', 'arms', 'Гантели'],
    ['skull-crusher', 'Французский жим', 'arms', 'Штанга'],
    ['triceps-pushdown', 'Разгибания на блоке', 'arms', 'Блок'],
    ['dips', 'Отжимания на брусьях', 'arms', 'Свой вес'],
    ['close-grip-push-up', 'Узкие отжимания', 'arms', 'Свой вес'],
    ['plank', 'Планка (сек)', 'core', 'Свой вес'],
    ['crunch', 'Скручивания', 'core', 'Свой вес'],
    ['hanging-leg-raise', 'Подъём ног в висе', 'core', 'Свой вес'],
    ['russian-twist', 'Русский твист', 'core', 'Свой вес'],
    ['bicycle-crunch', 'Велосипед', 'core', 'Свой вес'],
    ['ab-rollout', 'Ролик для пресса', 'core', 'Ролик']
  ].map(([id, name, muscle, equipment]) => ({
    id,
    name,
    muscle,
    equipment,
    custom: false,
    image: `./images/exercises/${id}.webp`
  }));

  const BUILTIN_TEMPLATES = [
    {
      id: 'push',
      name: 'Push',
      icon: 'arrowUp',
      minutes: 50,
      exercises: [
        ['bench-press', 4, 8],
        ['incline-db-press', 3, 10],
        ['seated-shoulder-press', 3, 10],
        ['lateral-raises', 3, 12],
        ['triceps-pushdown', 3, 12]
      ]
    },
    {
      id: 'pull',
      name: 'Pull',
      icon: 'arrowDown',
      minutes: 50,
      exercises: [
        ['pull-ups', 4, 8],
        ['bent-over-row', 4, 8],
        ['lat-pulldown', 3, 10],
        ['face-pull', 3, 12],
        ['barbell-curl', 3, 10]
      ]
    },
    {
      id: 'legs',
      name: 'Ноги',
      icon: 'zap',
      minutes: 55,
      exercises: [
        ['squat', 4, 8],
        ['romanian-deadlift', 3, 10],
        ['leg-press', 3, 12],
        ['leg-curl', 3, 12],
        ['calf-raise', 4, 15]
      ]
    },
    {
      id: 'fullbody',
      name: 'Всё тело',
      icon: 'layers',
      minutes: 50,
      exercises: [
        ['squat', 3, 8],
        ['bench-press', 3, 8],
        ['bent-over-row', 3, 8],
        ['seated-shoulder-press', 3, 10],
        ['hanging-leg-raise', 3, 12]
      ]
    },
    {
      id: 'home',
      name: 'Дома',
      icon: 'home',
      minutes: 35,
      exercises: [
        ['push-ups', 4, 12],
        ['bodyweight-squat', 4, 15],
        ['lunges', 3, 12],
        ['glute-bridge', 3, 15],
        ['crunch', 3, 15]
      ]
    }
  ].map((template) => ({
    ...template,
    custom: false,
    exercises: template.exercises.map(([exerciseId, sets, reps]) => ({ exerciseId, sets, reps }))
  }));

  const intFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const numberFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

  let state;
  let draft = null;
  let toastTimer = null;
  let audioCtx = null;
  let printCleanup = null;
  let printPreviousTitle = null;

  const ui = {
    tab: 'home',
    screen: 'tabs',
    picker: { mode: null, query: '', muscle: 'all' },
    calendar: { month: null, selectedDate: null },
    deferredPrompt: null,
    pendingImport: null
  };

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character]));
  }

  function icon(name, className = '') {
    return `<svg class="ic ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  function cap(value) {
    const text = String(value || '');
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function clampInt(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return clamp(Math.round(number), min, max);
  }

  function cleanNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function cleanWeight(value) {
    return Math.max(0, cleanNumber(value, 0));
  }

  function cleanReps(value) {
    return Math.max(0, Math.round(cleanNumber(value, 0)));
  }

  function safeText(value, fallback, maxLength) {
    const text = typeof value === 'string' ? value.trim() : '';
    return (text || fallback).slice(0, maxLength);
  }

  function plural(number, forms) {
    const absolute = Math.abs(Number(number) || 0) % 100;
    const last = absolute % 10;
    if (absolute > 10 && absolute < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

  function fmtVolume(value) {
    return intFormatter.format(Math.round(cleanNumber(value, 0)));
  }

  function fmtNumber(value) {
    return numberFormatter.format(cleanNumber(value, 0));
  }

  function todayKey() {
    return dateKey(new Date());
  }

  function dateKey(input) {
    const date = input instanceof Date ? input : new Date(input);
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function isValidDateKey(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function dateFromKey(value) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  function toTimestamp(value, fallback) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function startOfDay(input) {
    const date = new Date(input);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function startOfWeek(input = Date.now()) {
    const date = new Date(input);
    const offset = (date.getDay() + 6) % 7;
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    return date;
  }

  function formatWeekdayDate(timestamp) {
    const date = new Date(timestamp);
    return cap(`${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS_GEN[date.getMonth()]}`);
  }

  function formatDayMonthYear(timestamp) {
    const date = new Date(timestamp);
    return `${date.getDate()} ${MONTHS_GEN[date.getMonth()]} ${date.getFullYear()}`;
  }

  function formatShortDate(timestamp) {
    const date = new Date(timestamp);
    return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
  }

  function formatMonthYear(timestamp) {
    const date = new Date(timestamp);
    return `${cap(MONTHS_NOM[date.getMonth()])} ${date.getFullYear()}`;
  }

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function formatDateKeyLong(key) {
    if (!isValidDateKey(key)) return '';
    return formatDayMonthYear(dateFromKey(key));
  }

  function formatDuration(totalSeconds, short = false) {
    const seconds = Math.max(0, Math.round(cleanNumber(totalSeconds, 0)));
    if (seconds === 0) return '0 мин';
    if (seconds < 60) return `${seconds} с`;
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      const minuteText = minutes > 0 ? ` ${minutes} ${short ? 'м' : 'мин'}` : '';
      return `${hours} ч${minuteText}`;
    }
    return `${minutes} мин`;
  }

  function formatRestDuration(totalSeconds) {
    const seconds = Math.max(0, Math.round(cleanNumber(totalSeconds, 0)));
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    if (minutes === 0) return `${remainder} с`;
    if (remainder === 0) return `${minutes} мин`;
    return `${minutes} мин ${remainder} с`;
  }

  function formatClock(totalSeconds) {
    const seconds = Math.max(0, Math.floor(cleanNumber(totalSeconds, 0)));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    return hours > 0 ? `${hours}:${pad2(minutes)}:${pad2(remainder)}` : `${pad2(minutes)}:${pad2(remainder)}`;
  }

  function formatInputNumber(value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) return '';
    return String(Math.round(number * 100) / 100);
  }

  function muscleLabel(muscle) {
    return MUSCLES[muscle] || MUSCLES.other;
  }

  function greetingText() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Доброе утро';
    if (hour >= 12 && hour < 18) return 'Добрый день';
    if (hour >= 18 && hour < 23) return 'Добрый вечер';
    return 'Доброй ночи';
  }

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }

  function monthStart(input = Date.now()) {
    const date = new Date(input);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  function pastDateMaxKey() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return dateKey(date);
  }

  function dateTimeFromKey(key, time) {
    const [hours, minutes] = String(time).split(':').map(Number);
    const date = dateFromKey(key);
    date.setHours(hours, minutes, 0, 0);
    return date.getTime();
  }

  function isValidTimeString(value) {
    return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  }

  function normalizeExerciseImage(value) {
    if (typeof value !== 'string') return '';
    const data = value.trim();
    if (!data || data.length > MAX_EXERCISE_IMAGE_LENGTH) return '';
    if (!/^data:image\/(?:webp|png|jpe?g);base64,[A-Za-z0-9+/=]+$/i.test(data)) return '';
    return data;
  }

  function formatFullWeekdayDate(timestamp) {
    const date = new Date(timestamp);
    return cap(`${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS_GEN[date.getMonth()]} ${date.getFullYear()}`);
  }

  function formatCompactDate(timestamp) {
    const date = new Date(timestamp);
    if (date.getFullYear() === new Date().getFullYear()) return formatShortDate(timestamp);
    return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
  }

  function formatDayMonthGenitive(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear() === new Date().getFullYear() ? '' : ` ${date.getFullYear()}`;
    return `${date.getDate()} ${MONTHS_GEN[date.getMonth()]}${year}`;
  }

  // ---------------------------------------------------------------------------
  // Data loading / normalisation
  // ---------------------------------------------------------------------------

  function defaultState() {
    return {
      version: 1,
      settings: { ...DEFAULT_SETTINGS },
      workouts: [],
      templates: [],
      customExercises: [],
      weights: []
    };
  }

  function normalizeRest(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return DEFAULT_SETTINGS.restSeconds;
    return clamp(Math.round(number / 15) * 15, 30, 300);
  }

  function normalizeWorkout(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const startedAt = toTimestamp(raw.startedAt, Date.now());
    const finishedAt = Math.max(startedAt, toTimestamp(raw.finishedAt, startedAt));
    const exercises = (Array.isArray(raw.exercises) ? raw.exercises : [])
      .map((rawExercise) => {
        if (!rawExercise || typeof rawExercise !== 'object') return null;
        const known = EXERCISES.find((item) => item.id === rawExercise.exerciseId);
        const sets = (Array.isArray(rawExercise.sets) ? rawExercise.sets : [])
          .map((rawSet) => {
            if (!rawSet || typeof rawSet !== 'object') return null;
            const reps = cleanReps(rawSet.reps);
            if (reps <= 0) return null;
            return {
              id: typeof rawSet.id === 'string' && rawSet.id ? rawSet.id : uid('set'),
              weight: Math.round(cleanWeight(rawSet.weight) * 100) / 100,
              reps
            };
          })
          .filter(Boolean);
        if (!sets.length) return null;
        const exerciseId = typeof rawExercise.exerciseId === 'string' && rawExercise.exerciseId
          ? rawExercise.exerciseId
          : (known ? known.id : 'custom');
        return {
          id: typeof rawExercise.id === 'string' && rawExercise.id ? rawExercise.id : uid('ex'),
          exerciseId,
          name: safeText(rawExercise.name, known ? known.name : 'Упражнение', 60),
          muscle: MUSCLES[rawExercise.muscle] ? rawExercise.muscle : (known ? known.muscle : 'other'),
          sets
        };
      })
      .filter(Boolean);

    if (!exercises.length) return null;
    const totalVolume = exercises.reduce(
      (sum, exercise) => sum + exercise.sets.reduce((exerciseSum, set) => exerciseSum + set.weight * set.reps, 0),
      0
    );
    const totalSets = exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0);
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : uid('w'),
      name: safeText(raw.name, 'Тренировка', 60),
      startedAt,
      finishedAt,
      durationSec: Math.max(1, Math.round(cleanNumber(raw.durationSec, (finishedAt - startedAt) / 1000))),
      exercises,
      totalVolume: Math.round(totalVolume * 100) / 100,
      totalSets
    };
  }

  function normalizeState(raw) {
    const base = defaultState();
    const source = raw && typeof raw === 'object' ? raw : {};
    const rawSettings = source.settings && typeof source.settings === 'object' ? source.settings : {};
    const settings = {
      theme: ['system', 'dark', 'light'].includes(rawSettings.theme) ? rawSettings.theme : base.settings.theme,
      restSeconds: normalizeRest(rawSettings.restSeconds),
      weeklyGoal: clampInt(rawSettings.weeklyGoal, 1, 7, base.settings.weeklyGoal),
      sound: typeof rawSettings.sound === 'boolean' ? rawSettings.sound : base.settings.sound,
      vibration: typeof rawSettings.vibration === 'boolean' ? rawSettings.vibration : base.settings.vibration
    };

    const customExercises = (Array.isArray(source.customExercises) ? source.customExercises : [])
      .map((rawExercise) => {
        if (!rawExercise || typeof rawExercise !== 'object') return null;
        const name = typeof rawExercise.name === 'string' ? rawExercise.name.trim().slice(0, 40) : '';
        if (name.length < 2) return null;
        return {
          id: typeof rawExercise.id === 'string' && rawExercise.id ? rawExercise.id : uid('ex'),
          name,
          muscle: MUSCLES[rawExercise.muscle] ? rawExercise.muscle : 'other',
          equipment: safeText(rawExercise.equipment, 'Другое', 30),
          image: normalizeExerciseImage(rawExercise.image),
          custom: true
        };
      })
      .filter(Boolean);

    const exerciseLookup = new Map([...EXERCISES, ...customExercises].map((exercise) => [exercise.id, exercise]));

    const templates = (Array.isArray(source.templates) ? source.templates : [])
      .map((rawTemplate) => {
        if (!rawTemplate || typeof rawTemplate !== 'object') return null;
        const seen = new Set();
        const exercises = (Array.isArray(rawTemplate.exercises) ? rawTemplate.exercises : [])
          .map((item) => {
            if (!item || typeof item !== 'object') return null;
            const exercise = exerciseLookup.get(item.exerciseId);
            if (!exercise || seen.has(exercise.id)) return null;
            seen.add(exercise.id);
            return {
              exerciseId: exercise.id,
              sets: clampInt(item.sets, 1, 12, 3),
              reps: clampInt(item.reps, 1, 200, 10)
            };
          })
          .filter(Boolean);
        if (!exercises.length) return null;
        return {
          id: typeof rawTemplate.id === 'string' && rawTemplate.id ? rawTemplate.id : uid('tpl'),
          name: safeText(rawTemplate.name, 'Мой шаблон', 40),
          icon: 'dumbbell',
          custom: true,
          minutes: null,
          exercises
        };
      })
      .filter(Boolean);

    const weightsByDate = new Map();
    (Array.isArray(source.weights) ? source.weights : []).forEach((rawWeight) => {
      if (!rawWeight || typeof rawWeight !== 'object') return;
      if (!isValidDateKey(rawWeight.date)) return;
      const kg = cleanNumber(rawWeight.kg, 0);
      if (kg < 20 || kg > 500) return;
      weightsByDate.set(rawWeight.date, {
        id: typeof rawWeight.id === 'string' && rawWeight.id ? rawWeight.id : uid('wt'),
        kg: Math.round(kg * 10) / 10,
        date: rawWeight.date
      });
    });
    const weights = Array.from(weightsByDate.values()).sort((a, b) => a.date.localeCompare(b.date));

    const workouts = (Array.isArray(source.workouts) ? source.workouts : [])
      .map(normalizeWorkout)
      .filter(Boolean);

    return {
      version: 1,
      settings,
      workouts,
      templates,
      customExercises,
      weights
    };
  }

  function normalizeDraft(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const exercises = (Array.isArray(raw.exercises) ? raw.exercises : [])
      .map((rawExercise) => {
        if (!rawExercise || typeof rawExercise !== 'object') return null;
        const known = EXERCISES.find((item) => item.id === rawExercise.exerciseId);
        const sets = (Array.isArray(rawExercise.sets) ? rawExercise.sets : [])
          .map((rawSet) => {
            if (!rawSet || typeof rawSet !== 'object') return null;
            return {
              id: typeof rawSet.id === 'string' && rawSet.id ? rawSet.id : uid('set'),
              weight: cleanWeight(rawSet.weight),
              reps: cleanReps(rawSet.reps),
              done: Boolean(rawSet.done),
              touched: Boolean(rawSet.touched)
            };
          })
          .filter(Boolean);
        return {
          id: typeof rawExercise.id === 'string' && rawExercise.id ? rawExercise.id : uid('ex'),
          exerciseId: typeof rawExercise.exerciseId === 'string' && rawExercise.exerciseId
            ? rawExercise.exerciseId
            : (known ? known.id : 'custom'),
          name: safeText(rawExercise.name, known ? known.name : 'Упражнение', 60),
          muscle: MUSCLES[rawExercise.muscle] ? rawExercise.muscle : (known ? known.muscle : 'other'),
          sets
        };
      })
      .filter(Boolean);
    const startedAt = toTimestamp(raw.startedAt, Date.now());
    const editingWorkoutId = typeof raw.editingWorkoutId === 'string' && raw.editingWorkoutId
      ? raw.editingWorkoutId
      : null;
    const backdated = Boolean(raw.backdated || editingWorkoutId);
    const durationMin = backdated
      ? clampInt(raw.durationMin, MIN_PAST_DURATION_MIN, MAX_PAST_DURATION_MIN, 60)
      : null;
    let restTimer = null;
    if (!backdated && raw.restTimer && typeof raw.restTimer === 'object') {
      const endsAt = cleanNumber(raw.restTimer.endsAt, 0);
      const duration = cleanNumber(raw.restTimer.duration, 0);
      if (endsAt > Date.now() && duration > 0) restTimer = { endsAt, duration };
    }
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : uid('w'),
      name: typeof raw.name === 'string' ? raw.name.slice(0, 40) : 'Тренировка',
      startedAt,
      exercises,
      restTimer,
      backdated,
      durationMin,
      editingWorkoutId
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      console.warn('Не удалось загрузить данные', error);
      return defaultState();
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      return normalizeDraft(JSON.parse(raw));
    } catch (error) {
      console.warn('Не удалось восстановить активную тренировку', error);
      return null;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn('Не удалось сохранить данные', error);
      return false;
    }
  }

  function persistDraft() {
    try {
      if (draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      else localStorage.removeItem(DRAFT_KEY);
    } catch (error) {
      console.warn('Не удалось сохранить активную тренировку', error);
    }
  }

  // ---------------------------------------------------------------------------
  // Domain helpers
  // ---------------------------------------------------------------------------

  function allExercises() {
    return [...EXERCISES, ...state.customExercises];
  }

  function findExercise(exerciseId) {
    return allExercises().find((exercise) => exercise.id === exerciseId) || null;
  }

  function findTemplate(templateId) {
    return BUILTIN_TEMPLATES.find((template) => template.id === templateId)
      || state.templates.find((template) => template.id === templateId)
      || null;
  }

  function sortedWorkouts() {
    return [...state.workouts].sort((a, b) => (b.startedAt - a.startedAt) || (b.finishedAt - a.finishedAt));
  }

  function isEditablePastWorkout(workout) {
    return Boolean(workout) && dateKey(workout.startedAt) < todayKey();
  }

  function templateMinutes(template) {
    if (Number.isFinite(template.minutes) && template.minutes > 0) return template.minutes;
    const totalSets = template.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
    return Math.max(15, Math.round((totalSets * 2.5 + template.exercises.length * 5) / 5) * 5);
  }

  function getWeekStats() {
    const start = startOfWeek(new Date());
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    const workouts = state.workouts.filter((workout) => workout.startedAt >= start.getTime() && workout.startedAt < end.getTime());
    return {
      count: workouts.length,
      volume: workouts.reduce((sum, workout) => sum + workout.totalVolume, 0),
      duration: workouts.reduce((sum, workout) => sum + workout.durationSec, 0)
    };
  }

  function buildWeeklySeries(count = 8) {
    const currentStart = startOfWeek(new Date());
    const weeks = [];
    for (let index = count - 1; index >= 0; index -= 1) {
      const start = new Date(currentStart);
      start.setDate(start.getDate() - index * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const workouts = state.workouts.filter((workout) => workout.startedAt >= start.getTime() && workout.startedAt < end.getTime());
      weeks.push({
        start: start.getTime(),
        end: end.getTime(),
        volume: workouts.reduce((sum, workout) => sum + workout.totalVolume, 0),
        count: workouts.length,
        label: `${start.getDate()}.${start.getMonth() + 1}`,
        current: index === 0
      });
    }
    return weeks;
  }

  function getDraftStats(target = draft) {
    const stats = {
      doneSets: 0,
      pendingSets: 0,
      totalSets: 0,
      actualSets: 0,
      doneVolume: 0,
      pendingVolume: 0,
      actualVolume: 0,
      exerciseCount: 0
    };
    if (!target) return stats;
    stats.exerciseCount = target.exercises.length;
    target.exercises.forEach((exercise) => {
      exercise.sets.forEach((set) => {
        stats.totalSets += 1;
        const reps = cleanReps(set.reps);
        const weight = cleanWeight(set.weight);
        if (reps <= 0) return;
        if (set.done) {
          stats.doneSets += 1;
          stats.doneVolume += weight * reps;
        } else if (set.touched) {
          stats.pendingSets += 1;
          stats.pendingVolume += weight * reps;
        }
      });
    });
    stats.actualSets = stats.doneSets + stats.pendingSets;
    stats.actualVolume = stats.doneVolume + stats.pendingVolume;
    return stats;
  }

  function findDraftExercise(exerciseInstanceId) {
    return draft ? draft.exercises.find((exercise) => exercise.id === exerciseInstanceId) || null : null;
  }

  function findDraftSet(exerciseInstanceId, setId) {
    const exercise = findDraftExercise(exerciseInstanceId);
    return exercise ? exercise.sets.find((set) => set.id === setId) || null : null;
  }

  function previousSetsFor(exerciseId, before = Infinity) {
    for (const workout of sortedWorkouts()) {
      if (workout.finishedAt > before) continue;
      const exercise = workout.exercises.find((item) => item.exerciseId === exerciseId);
      if (exercise) return exercise.sets.map((set) => ({ weight: set.weight, reps: set.reps }));
    }
    return [];
  }

  function performanceLabel(weight, reps) {
    const safeWeight = cleanWeight(weight);
    const safeReps = cleanReps(reps);
    return safeWeight > 0 ? `${fmtNumber(safeWeight)} кг × ${safeReps}` : `свой вес × ${safeReps}`;
  }

  function dominantReps(sets) {
    const counts = new Map();
    sets.forEach((set) => {
      const reps = cleanReps(set.reps);
      if (reps > 0) counts.set(reps, (counts.get(reps) || 0) + 1);
    });
    let bestReps = 10;
    let bestCount = 0;
    counts.forEach((count, reps) => {
      if (count > bestCount) {
        bestCount = count;
        bestReps = reps;
      }
    });
    return bestReps;
  }

  function makeDraftExercise(exercise, plannedSets, plannedReps, beforeTimestamp = Infinity) {
    const previous = previousSetsFor(exercise.id, beforeTimestamp);
    const count = plannedSets > 0 ? plannedSets : (previous.length ? Math.min(previous.length, 12) : 3);
    const sets = [];
    for (let index = 0; index < count; index += 1) {
      const previousSet = previous[index] || (previous.length ? previous[previous.length - 1] : null);
      sets.push({
        id: uid('set'),
        weight: previousSet ? previousSet.weight : 0,
        reps: previousSet ? previousSet.reps : plannedReps,
        done: false,
        touched: false
      });
    }
    return {
      id: uid('ex'),
      exerciseId: exercise.id,
      name: exercise.name,
      muscle: exercise.muscle,
      sets
    };
  }

  function buildPrMap(workouts) {
    const best = new Map();
    const sorted = [...workouts].sort((a, b) => (b.startedAt - a.startedAt) || (b.finishedAt - a.finishedAt));
    sorted.forEach((workout) => {
      workout.exercises.forEach((exercise) => {
        exercise.sets.forEach((set) => {
          if (set.weight <= 0 || set.reps <= 0) return;
          const current = best.get(exercise.exerciseId);
          if (!current || set.weight > current.weight || (set.weight === current.weight && set.reps > current.reps)) {
            best.set(exercise.exerciseId, {
              exerciseId: exercise.exerciseId,
              name: exercise.name,
              weight: set.weight,
              reps: set.reps,
              achievedAt: workout.startedAt
            });
          }
        });
      });
    });
    return best;
  }

  function computePRs(workouts = state.workouts) {
    return Array.from(buildPrMap(workouts).values()).sort((a, b) => b.achievedAt - a.achievedAt);
  }

  function findNewPrs(workout, oldPrMap) {
    const records = [];
    workout.exercises.forEach((exercise) => {
      let best = null;
      exercise.sets.forEach((set) => {
        if (set.weight <= 0 || set.reps <= 0) return;
        if (!best || set.weight > best.weight || (set.weight === best.weight && set.reps > best.reps)) {
          best = set;
        }
      });
      if (!best) return;
      const previous = oldPrMap.get(exercise.exerciseId);
      if (!previous || best.weight > previous.weight || (best.weight === previous.weight && best.reps > previous.reps)) {
        records.push({ name: exercise.name, weight: best.weight, reps: best.reps });
      }
    });
    return records;
  }

  function buildWorkoutFromDraft(includePending) {
    if (!draft) return null;
    const exercises = draft.exercises
      .map((exercise) => {
        const sets = exercise.sets
          .filter((set) => cleanReps(set.reps) > 0 && (set.done || (includePending && set.touched)))
          .map((set) => ({
            id: set.id,
            weight: Math.round(cleanWeight(set.weight) * 100) / 100,
            reps: cleanReps(set.reps)
          }));
        if (!sets.length) return null;
        return {
          id: exercise.id,
          exerciseId: exercise.exerciseId,
          name: safeText(exercise.name, 'Упражнение', 60),
          muscle: MUSCLES[exercise.muscle] ? exercise.muscle : 'other',
          sets
        };
      })
      .filter(Boolean);
    if (!exercises.length) return null;

    const startedAt = draft.startedAt;
    const durationMin = draft.backdated
      ? clampInt(draft.durationMin, MIN_PAST_DURATION_MIN, MAX_PAST_DURATION_MIN, 60)
      : null;
    const finishedAt = draft.backdated ? startedAt + durationMin * 60 * 1000 : Date.now();
    const totalVolume = exercises.reduce(
      (sum, exercise) => sum + exercise.sets.reduce((exerciseSum, set) => exerciseSum + set.weight * set.reps, 0),
      0
    );
    return {
      id: draft.id,
      name: (draft.name || '').trim().slice(0, 40) || 'Тренировка',
      startedAt,
      finishedAt,
      durationSec: draft.backdated ? durationMin * 60 : Math.max(1, Math.round((finishedAt - startedAt) / 1000)),
      exercises,
      totalVolume: Math.round(totalVolume * 100) / 100,
      totalSets: exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0)
    };
  }

  // ---------------------------------------------------------------------------
  // Theme, sheets, toasts
  // ---------------------------------------------------------------------------

  function resolvedTheme() {
    if (state.settings.theme === 'light' || state.settings.theme === 'dark') return state.settings.theme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme() {
    const theme = resolvedTheme();
    document.documentElement.dataset.theme = theme;
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0d120e' : '#f4f6ef');
  }

  function openSheet({ kicker = '', title, body }) {
    const dialog = $('#sheet');
    const wasOpen = dialog.open;
    dialog.innerHTML = `
      <div class="sheet-content">
        <div class="sheet-grab" aria-hidden="true"></div>
        <div class="sheet-head">
          <div class="sheet-head-copy">
            ${kicker ? `<p class="sheet-kicker">${esc(kicker)}</p>` : ''}
            <h2 class="sheet-title" id="sheet-title">${esc(title)}</h2>
          </div>
          <button class="icon-btn sheet-close" type="button" data-action="close-sheet" aria-label="Закрыть">${icon('x')}</button>
        </div>
        <div class="sheet-body">${body}</div>
      </div>
    `;
    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('sheet-open');
    } else if (wasOpen) {
      const closeButton = $('.sheet-close', dialog);
      if (closeButton) closeButton.focus({ preventScroll: true });
    }
  }

  function closeSheet() {
    const dialog = $('#sheet');
    if (dialog && dialog.open) dialog.close();
  }

  function toast(message) {
    const dialog = $('#sheet');
    clearTimeout(toastTimer);
    if (dialog && dialog.open) {
      const content = $('.sheet-content', dialog);
      if (!content) return;
      let box = $('.sheet-toast', content);
      if (!box) {
        box = document.createElement('div');
        box.className = 'sheet-toast';
        box.setAttribute('role', 'status');
        box.setAttribute('aria-live', 'polite');
        content.appendChild(box);
      }
      box.textContent = message;
      // Re-add the class on the next frame so repeated messages animate again.
      box.classList.remove('show');
      requestAnimationFrame(() => box.classList.add('show'));
      toastTimer = setTimeout(() => box.classList.remove('show'), 2600);
      return;
    }
    const element = $('#toast');
    if (!element) return;
    element.textContent = message;
    const position = ui.screen === 'workout'
      ? (draft && draft.restTimer ? 190 : 98)
      : 96;
    element.style.bottom = `calc(${position}px + env(safe-area-inset-bottom))`;
    element.classList.add('show');
    toastTimer = setTimeout(() => element.classList.remove('show'), 2400);
  }

  function primeAudio() {
    if (!state || !state.settings.sound) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => undefined);
    } catch (error) {
      // Audio is optional; the rest timer still works silently.
    }
  }

  function playBeep() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => undefined);
      const now = audioCtx.currentTime;
      [0, 0.18].forEach((offset, index) => {
        const oscillator = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = index === 0 ? 880 : 1100;
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.18, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
        oscillator.connect(gain);
        gain.connect(audioCtx.destination);
        oscillator.start(now + offset);
        oscillator.stop(now + offset + 0.18);
      });
    } catch (error) {
      // Sound is optional.
    }
  }

  function notifyRestDone() {
    if (state.settings.sound) playBeep();
    if (state.settings.vibration && navigator.vibrate) {
      try {
        navigator.vibrate([140, 70, 140]);
      } catch (error) {
        // Vibration is optional.
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Rendering — shared pieces
  // ---------------------------------------------------------------------------

  function renderTopbar() {
    if (ui.tab === 'home') {
      return `
        <header class="topbar">
          <div class="brand">
            <span class="brand-mark">${icon('dumbbell')}</span>
            <span class="brand-name">форма</span>
          </div>
          ${renderThemeButton()}
        </header>
      `;
    }
    const titles = { history: 'История', progress: 'Прогресс', settings: 'Настройки' };
    return `
      <header class="topbar">
        <h1 class="topbar-title">${titles[ui.tab] || ''}</h1>
        ${renderThemeButton()}
      </header>
    `;
  }

  function renderThemeButton() {
    const dark = resolvedTheme() === 'dark';
    return `<button class="icon-btn" type="button" data-action="toggle-theme" aria-label="Переключить на ${dark ? 'светлую' : 'тёмную'} тему">${icon(dark ? 'moon' : 'sun')}</button>`;
  }

  function renderTabbar() {
    const tabs = [
      { id: 'home', label: 'Главная', icon: 'home' },
      { id: 'history', label: 'История', icon: 'history' },
      { id: 'progress', label: 'Прогресс', icon: 'chart' },
      { id: 'settings', label: 'Настройки', icon: 'settings' }
    ];
    return `
      <nav class="tabbar" aria-label="Основная навигация">
        ${tabs.map((tab) => `
          <button class="tab ${ui.tab === tab.id ? 'active' : ''}" type="button" data-action="tab" data-tab="${tab.id}" ${ui.tab === tab.id ? 'aria-current="page"' : ''}>
            ${icon(tab.icon)}
            <span>${tab.label}</span>
          </button>
        `).join('')}
      </nav>
    `;
  }

  function tabsView() {
    const content = ui.tab === 'history'
      ? historyView()
      : ui.tab === 'progress'
        ? progressView()
        : ui.tab === 'settings'
          ? settingsView()
          : homeView();
    return `${renderTopbar()}<main class="main">${content}</main>${renderTabbar()}`;
  }

  function renderActiveBanner() {
    if (!draft) return '';
    const isEditing = Boolean(draft.editingWorkoutId);
    const isPast = Boolean(draft.backdated || isEditing);
    const timer = formatClock((Date.now() - draft.startedAt) / 1000);
    const name = draft.name.trim() || 'Тренировка';
    const detail = isPast
      ? `${formatShortDate(draft.startedAt)} · ${isEditing ? 'редактирование' : 'прошлая тренировка'}`
      : `<span id="banner-timer">${timer}</span>`;
    return `
      <button class="active-banner" type="button" data-action="resume-workout">
        <span class="banner-dot" aria-hidden="true"></span>
        <span class="banner-copy">
          <strong>${isEditing ? 'Редактирование тренировки' : isPast ? 'Прошлая тренировка' : 'Тренировка идёт'}</strong>
          <small>${esc(name)} · ${detail}</small>
        </span>
        <span class="banner-cta">Продолжить ${icon('chevronRight')}</span>
      </button>
    `;
  }

  function renderWorkoutRow(workout) {
    const date = new Date(workout.startedAt);
    const meta = `${workout.exercises.length} упр. · ${workout.totalSets} ${plural(workout.totalSets, ['подход', 'подхода', 'подходов'])}`;
    return `
      <button class="workout-row" type="button" data-action="open-workout" data-id="${esc(workout.id)}">
        <span class="workout-date"><strong>${date.getDate()}</strong><span>${MONTHS_SHORT[date.getMonth()]}</span></span>
        <span class="workout-row-main">
          <strong>${esc(workout.name)}</strong>
          <small>${meta}</small>
        </span>
        <span class="workout-row-volume"><strong>${fmtVolume(workout.totalVolume)}</strong><span>кг</span></span>
        ${icon('chevronRight', 'row-chevron')}
      </button>
    `;
  }

  function buildWorkoutReportHtml(workouts) {
    const ordered = [...workouts].sort((a, b) => b.startedAt - a.startedAt);
    const count = ordered.length;
    const totalSets = ordered.reduce((sum, workout) => sum + workout.totalSets, 0);
    const totalVolume = ordered.reduce((sum, workout) => sum + workout.totalVolume, 0);
    const totalDuration = ordered.reduce((sum, workout) => sum + workout.durationSec, 0);
    const oldest = ordered.reduce((earliest, workout) => workout.startedAt < earliest.startedAt ? workout : earliest);
    const newest = ordered.reduce((latest, workout) => workout.startedAt > latest.startedAt ? workout : latest);
    const period = dateKey(oldest.startedAt) === dateKey(newest.startedAt)
      ? formatDayMonthYear(oldest.startedAt)
      : `${formatDayMonthYear(oldest.startedAt)} — ${formatDayMonthYear(newest.startedAt)}`;
    const subtitle = count === 1
      ? `1 тренировка · ${formatDayMonthYear(ordered[0].startedAt)}`
      : `${count} ${plural(count, ['тренировка', 'тренировки', 'тренировок'])} · ${period}`;
    const generated = formatDayMonthYear(Date.now());
    const workoutBlocks = ordered.map((workout) => {
      const rows = workout.exercises.map((exercise) => `
        <tr>
          <td class="ex-name">${esc(exercise.name)}</td>
          <td><div class="sets">${exercise.sets.map((set, index) => `<span class="set"><b>${index + 1}</b>${esc(performanceLabel(set.weight, set.reps))}</span>`).join('')}</div></td>
        </tr>`).join('');
      return `
        <section class="workout">
          <div class="workout-head">
            <h2>${esc(workout.name)}</h2>
            <div class="workout-when">${formatDayMonthYear(workout.startedAt)} · ${formatTime(workout.startedAt)}</div>
          </div>
          <div class="workout-stats">
            <span><b>${formatDuration(workout.durationSec)}</b> время</span>
            <span><b>${workout.totalSets}</b> ${plural(workout.totalSets, ['подход', 'подхода', 'подходов'])}</span>
            <span><b>${fmtVolume(workout.totalVolume)} кг</b> объём</span>
            <span><b>${workout.exercises.length}</b> ${plural(workout.exercises.length, ['упражнение', 'упражнения', 'упражнений'])}</span>
          </div>
          <table class="exercise-table">
            <thead><tr><th>Упражнение</th><th>Подходы</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </section>`;
    }).join('');
    return `<style>
      #print-report { display: none; }
      @page { size: A4; margin: 14mm 13mm 15mm; }
      @media print {
        html { background: #fff !important; }
        body.printing-report { margin: 0 !important; padding: 0 !important; overflow: visible !important; height: auto !important; min-height: 0 !important; background: #fff !important; color: #172018 !important; font-family: "Segoe UI", Arial, sans-serif; font-size: 10pt; line-height: 1.45; }
        body.printing-report > #app,
        body.printing-report > #sheet,
        body.printing-report > #toast,
        body.printing-report > noscript { display: none !important; }
        body.printing-report > #print-report { display: block !important; }
        #print-report .report { margin: 0; }
        #print-report .report-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding-bottom: 9px; border-bottom: 2px solid #1b241d; }
        #print-report .brand { font-size: 22pt; font-weight: 800; line-height: 1; letter-spacing: -0.045em; }
        #print-report .brand small { display: block; margin-top: 4px; color: #5b675d; font-size: 7.5pt; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
        #print-report .report-meta { flex: none; color: #5b675d; font-size: 8pt; text-align: right; }
        #print-report h1 { margin: 18px 0 2px; font-size: 22pt; line-height: 1.12; letter-spacing: -0.035em; }
        #print-report .subtitle { margin: 0; color: #5b675d; font-size: 9.5pt; }
        #print-report .report-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-top: 14px; }
        #print-report .report-summary div { min-width: 0; padding: 8px 9px; border: 1px solid #d7ded0; border-radius: 7px; }
        #print-report .report-summary span { display: block; color: #5b675d; font-size: 7pt; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
        #print-report .report-summary b { display: block; margin-top: 2px; font-size: 12pt; line-height: 1.2; }
        #print-report .workout { margin-top: 18px; break-inside: avoid; page-break-inside: avoid; }
        #print-report .workout-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: 5px; border-bottom: 1.5px solid #1b241d; }
        #print-report .workout h2 { margin: 0; font-size: 14pt; line-height: 1.25; letter-spacing: -0.02em; }
        #print-report .workout-when { flex: none; color: #4e5b50; font-size: 8.5pt; text-align: right; }
        #print-report .workout-stats { display: flex; flex-wrap: wrap; gap: 4px 15px; margin: 7px 0 4px; color: #5b675d; font-size: 8.5pt; }
        #print-report .workout-stats b { color: #1b241d; font-weight: 700; }
        #print-report .exercise-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        #print-report .exercise-table th { padding: 5px 8px 4px 0; border-bottom: 1px solid #d7ded0; color: #5b675d; font-size: 7pt; font-weight: 700; letter-spacing: 0.07em; text-align: left; text-transform: uppercase; }
        #print-report .exercise-table th:first-child { width: 36%; }
        #print-report .exercise-table td { padding: 5px 8px 5px 0; border-bottom: 1px solid #e7ebe3; vertical-align: top; }
        #print-report .exercise-table tr { break-inside: avoid; page-break-inside: avoid; }
        #print-report .ex-name { font-weight: 700; overflow-wrap: anywhere; }
        #print-report .sets { display: flex; flex-wrap: wrap; gap: 2px 12px; }
        #print-report .set { display: inline-flex; align-items: baseline; gap: 4px; white-space: nowrap; }
        #print-report .set b { color: #7a857b; font-size: 7.5pt; font-weight: 600; }
        #print-report .report-footer { margin-top: 20px; padding-top: 7px; border-top: 1px solid #d7ded0; color: #5b675d; font-size: 8pt; }
      }
    </style>
    <article class="report">
      <header class="report-head">
        <div class="brand">форма<small>Дневник тренировок</small></div>
        <div class="report-meta">PDF-отчёт<br>${generated}</div>
      </header>
      <h1>Дневник тренировок</h1>
      <p class="subtitle">${subtitle}</p>
      <div class="report-summary">
        <div><span>Тренировки</span><b>${count}</b></div>
        <div><span>Подходы</span><b>${totalSets}</b></div>
        <div><span>Объём</span><b>${fmtVolume(totalVolume)} кг</b></div>
        <div><span>Время</span><b>${formatDuration(totalDuration)}</b></div>
      </div>
      ${workoutBlocks}
      <footer class="report-footer">Сформировано в приложении «Форма» · ${generated}</footer>
    </article>`;
  }

  function cleanupPrintReport() {
    if (printCleanup) {
      window.removeEventListener('afterprint', printCleanup);
      printCleanup = null;
    }
    const report = document.getElementById('print-report');
    if (report) report.remove();
    document.body.classList.remove('printing-report');
    if (printPreviousTitle !== null) {
      document.title = printPreviousTitle;
      printPreviousTitle = null;
    }
  }

  function printWorkoutReport(workouts) {
    const items = (Array.isArray(workouts) ? workouts : []).filter(Boolean);
    if (!items.length) {
      toast('Нет тренировок для экспорта');
      return;
    }
    cleanupPrintReport();
    const report = document.createElement('div');
    report.id = 'print-report';
    report.innerHTML = buildWorkoutReportHtml(items);
    printPreviousTitle = document.title;
    document.title = items.length === 1 ? `${items[0].name} — Форма` : 'Тренировки — Форма';
    document.body.appendChild(report);
    document.body.classList.add('printing-report');
    printCleanup = () => cleanupPrintReport();
    window.addEventListener('afterprint', printCleanup, { once: true });
    toast('В окне печати выберите «Сохранить как PDF»');
    try {
      window.print();
    } catch (error) {
      console.error('Не удалось открыть окно печати', error);
      cleanupPrintReport();
      toast('Не удалось открыть окно печати');
    }
  }

  function renderTemplateCard(template) {
    return `
      <button class="template-card" type="button" data-action="start-template" data-template-id="${esc(template.id)}">
        <span class="template-top">
          <span class="template-icon">${icon(template.icon || 'dumbbell')}</span>
          ${template.custom ? '<span class="template-badge">Моё</span>' : ''}
        </span>
        <strong>${esc(template.name)}</strong>
        <small class="template-meta">${template.exercises.length} упр. · ${templateMinutes(template)} мин</small>
      </button>
    `;
  }

  function renderCalendarEntry(title, subtitle) {
    return `
      <button class="calendar-entry" type="button" data-action="open-calendar">
        <span class="calendar-entry-icon">${icon('calendar')}</span>
        <span class="calendar-entry-copy">
          <strong>${esc(title)}</strong>
          <small>${esc(subtitle)}</small>
        </span>
        ${icon('chevronRight', 'row-chevron')}
      </button>
    `;
  }

  function renderExerciseThumb(exercise, extraClass = '') {
    const source = exercise && typeof exercise.image === 'string' ? exercise.image : '';
    if (source) {
      return `<span class="ex-thumb ${extraClass}"><img src="${esc(source)}" alt="" loading="lazy" decoding="async"></span>`;
    }
    const letter = ((exercise && exercise.name) || 'Ф').trim().charAt(0).toUpperCase() || 'Ф';
    return `<span class="ex-thumb ex-thumb-placeholder ${extraClass}" aria-hidden="true">${esc(letter)}</span>`;
  }

  function weekHint(count, goal) {
    if (count === 0) return 'Начните с первой тренировки на этой неделе';
    const remaining = goal - count;
    if (remaining <= 0) return 'Цель недели выполнена — отличная работа!';
    return `Остал${remaining === 1 ? 'ась' : 'ось'} ${remaining} ${plural(remaining, ['тренировка', 'тренировки', 'тренировок'])} до цели`;
  }

  // ---------------------------------------------------------------------------
  // Views — home, history, progress, settings
  // ---------------------------------------------------------------------------

  function homeView() {
    const week = getWeekStats();
    const goal = state.settings.weeklyGoal;
    const progress = goal > 0 ? Math.min(100, Math.round((week.count / goal) * 100)) : 0;
    const recent = sortedWorkouts().slice(0, 3);
    const greeting = greetingText();
    const quickTemplates = [...state.templates, ...BUILTIN_TEMPLATES].slice(0, Math.max(4, state.templates.length + 2));

    return `
      <section class="greeting">
        <p class="eyebrow">${formatWeekdayDate(Date.now())}</p>
        <h1>${greeting}</h1>
      </section>
      ${draft ? renderActiveBanner() : ''}
      <section class="week-card" aria-label="Прогресс за неделю">
        <div class="week-copy">
          <span class="week-overline">Эта неделя</span>
          <h2>${week.count} из ${goal} тренировок</h2>
          <p class="week-hint">${weekHint(week.count, goal)}</p>
          <div class="week-stats">
            <div><strong>${fmtVolume(week.volume)}</strong><span>кг объём</span></div>
            <div><strong>${formatDuration(week.duration)}</strong><span>время</span></div>
          </div>
        </div>
        <div class="ring" style="--p:${progress}%" role="img" aria-label="Выполнено ${progress}% недельной цели">
          <div class="ring-inner"><strong>${week.count}</strong><span>из ${goal}</span></div>
        </div>
      </section>
      ${!draft ? `
        <div class="start-block">
          <button class="btn btn-primary btn-lg start-cta" type="button" data-action="open-start">
            ${icon('plus')} Начать тренировку
          </button>
          ${renderCalendarEntry('Прошлая тренировка', 'Выбрать дату в календаре')}
          <section class="section">
            <div class="section-head">
              <h2>Быстрый старт</h2>
              <button class="text-btn" type="button" data-action="open-start">Все</button>
            </div>
            <div class="template-scroll">
              ${quickTemplates.map(renderTemplateCard).join('')}
            </div>
          </section>
        </div>
      ` : ''}
      <section class="section">
        <div class="section-head">
          <h2>Недавние тренировки</h2>
          ${state.workouts.length ? `<button class="text-btn" type="button" data-action="tab" data-tab="history">Все</button>` : ''}
        </div>
        ${recent.length
          ? `<div class="workout-list">${recent.map(renderWorkoutRow).join('')}</div>`
          : `<div class="empty compact">
              <div class="empty-icon">${icon('dumbbell')}</div>
              <h3>Здесь появятся тренировки</h3>
              <p>Завершите первую тренировку — она сохранится в журнале и учтётся в прогрессе.</p>
            </div>`}
      </section>
    `;
  }

  function historyView() {
    const workouts = sortedWorkouts();
    const banner = draft ? renderActiveBanner() : '';
    const calendarEntry = renderCalendarEntry('Календарь тренировок', 'Выбрать день и добавить тренировку');

    if (!workouts.length) {
      return `
        ${banner}
        ${calendarEntry}
        <div class="empty">
          <div class="empty-icon">${icon('history')}</div>
          <h3>История пока пуста</h3>
          <p>Завершённые тренировки будут собираться здесь. Начните первую или добавьте прошедшую через календарь.</p>
          ${!draft ? `<button class="btn btn-primary" type="button" data-action="open-start">${icon('plus')} Начать тренировку</button>` : ''}
        </div>
      `;
    }

    const groups = [];
    const groupMap = new Map();
    workouts.forEach((workout) => {
      const date = new Date(workout.startedAt);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (!groupMap.has(key)) {
        const group = { label: formatMonthYear(workout.startedAt), items: [] };
        groupMap.set(key, group);
        groups.push(group);
      }
      groupMap.get(key).items.push(workout);
    });

    const totalVolume = workouts.reduce((sum, workout) => sum + workout.totalVolume, 0);
    return `
      ${banner}
      ${calendarEntry}
      <div class="list-intro">
        <span>${workouts.length} ${plural(workouts.length, ['тренировка', 'тренировки', 'тренировок'])}</span>
        <span>${fmtVolume(totalVolume)} кг объёма</span>
      </div>
      <button class="btn btn-secondary btn-block history-export-btn" type="button" data-action="export-pdf-all" title="В окне печати выберите «Сохранить как PDF»">${icon('download')} Экспорт тренировок в PDF</button>
      ${groups.map((group) => `
        <section class="month-group">
          <h2 class="month-title">${group.label}</h2>
          <div class="workout-list">${group.items.map(renderWorkoutRow).join('')}</div>
        </section>
      `).join('')}
    `;
  }

  function renderWeightSparkline(weights) {
    const entries = weights.slice(-12);
    const width = 320;
    const height = 84;
    const padX = 5;
    const padTop = 12;
    const padBottom = 9;
    const values = entries.map((entry) => entry.kg);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const points = entries.map((entry, index) => ({
      x: padX + (index * (width - padX * 2)) / Math.max(1, entries.length - 1),
      y: padTop + (1 - (entry.kg - min) / span) * (height - padTop - padBottom)
    }));
    const line = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
    const area = `M ${points[0].x.toFixed(1)} ${height} L ${points.map((point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' L ')} L ${points[points.length - 1].x.toFixed(1)} ${height} Z`;
    const last = points[points.length - 1];
    return `
      <svg class="sparkline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Динамика веса тела">
        <path class="spark-area" d="${area}"/>
        <polyline class="spark-line" points="${line}"/>
        <circle class="spark-dot" cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="3.4"/>
      </svg>
    `;
  }

  function renderRecordRow(record) {
    return `
      <div class="record-row">
        <span class="record-icon">${icon('trophy')}</span>
        <span class="record-main">
          <strong>${esc(record.name)}</strong>
          <small>${formatShortDate(record.achievedAt)}</small>
        </span>
        <span class="record-value">${fmtNumber(record.weight)} кг<small>× ${record.reps}</small></span>
      </div>
    `;
  }

  function progressView() {
    const workouts = sortedWorkouts();
    const banner = draft ? renderActiveBanner() : '';
    const totalVolume = workouts.reduce((sum, workout) => sum + workout.totalVolume, 0);
    const totalDuration = workouts.reduce((sum, workout) => sum + workout.durationSec, 0);
    const weeks = buildWeeklySeries(8);
    const maxVolume = Math.max(0, ...weeks.map((week) => week.volume));
    const currentWeek = weeks[weeks.length - 1];
    const prs = computePRs(workouts);
    const topPrs = prs.slice(0, 4);
    const latestWeight = state.weights[state.weights.length - 1] || null;
    const previousWeight = state.weights.length > 1 ? state.weights[state.weights.length - 2] : null;
    let weightDelta = '';
    if (latestWeight && previousWeight) {
      const delta = latestWeight.kg - previousWeight.kg;
      weightDelta = Math.abs(delta) < 0.05
        ? 'без изменений'
        : `${delta > 0 ? '+' : '−'}${fmtNumber(Math.abs(delta))} кг`;
    }

    return `
      ${banner}
      <div class="summary-strip" aria-label="Итоги за всё время">
        <div class="stat-card"><strong>${workouts.length}</strong><span>всего</span></div>
        <div class="stat-card"><strong>${fmtVolume(totalVolume)}</strong><span>кг объём</span></div>
        <div class="stat-card"><strong>${formatDuration(totalDuration, true)}</strong><span>время</span></div>
      </div>

      <section class="card chart-card">
        <div class="card-head">
          <div>
            <span class="overline">Нагрузка</span>
            <h2>Объём по неделям</h2>
          </div>
          <span class="pill">8 недель</span>
        </div>
        ${maxVolume > 0 ? `
          <div class="bars" role="img" aria-label="Столбчатая диаграмма объёма тренировок за последние 8 недель">
            ${weeks.map((week) => {
              const height = week.volume > 0 ? Math.max(7, Math.round((week.volume / maxVolume) * 100)) : 0;
              return `
                <div class="bar-col ${week.current ? 'current' : ''}" title="${formatDayMonthYear(week.start)} — ${fmtVolume(week.volume)} кг">
                  <div class="bar-track"><div class="bar" style="height:${height}%"></div></div>
                  <span class="bar-label">${week.label}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="chart-foot">
            <span>На этой неделе</span>
            <strong>${fmtVolume(currentWeek.volume)} кг</strong>
          </div>
        ` : `
          <div class="chart-empty">
            ${icon('chart')}
            <span>Завершите тренировку, чтобы увидеть динамику объёма.</span>
          </div>
        `}
      </section>

      <section class="card records-card">
        <div class="card-head">
          <div>
            <span class="overline">Сила</span>
            <h2>Личные рекорды</h2>
          </div>
          ${prs.length ? `<button class="text-btn" type="button" data-action="open-prs">Все</button>` : ''}
        </div>
        ${topPrs.length
          ? `<div class="record-list">${topPrs.map(renderRecordRow).join('')}</div>`
          : `<div class="card-empty">
              <span class="card-empty-icon">${icon('trophy')}</span>
              <p>Личные рекорды появятся, когда вы добавите вес в упражнениях.</p>
            </div>`}
      </section>

      <section class="card weight-card">
        <div class="card-head">
          <div>
            <span class="overline">Контроль</span>
            <h2>Вес тела</h2>
          </div>
          ${state.weights.length ? `<button class="text-btn" type="button" data-action="open-weight-history">История</button>` : ''}
        </div>
        ${latestWeight ? `
          <div class="weight-top">
            <div class="weight-now"><strong>${fmtNumber(latestWeight.kg)}<small> кг</small></strong></div>
            ${weightDelta ? `<span class="weight-delta">${weightDelta}</span>` : ''}
          </div>
          ${state.weights.length > 1
            ? renderWeightSparkline(state.weights)
            : `<div class="spark-empty">Добавьте ещё одно измерение, чтобы увидеть динамику.</div>`}
        ` : `<div class="spark-empty">Записывайте вес, чтобы видеть динамику.</div>`}
        <form class="weight-form" data-form="weight" novalidate>
          <input class="input weight-input" type="text" name="weight" inputmode="decimal" maxlength="6" placeholder="Например, 78,4" aria-label="Вес тела в килограммах" autocomplete="off">
          <button class="btn btn-secondary" type="submit">Записать</button>
        </form>
      </section>
    `;
  }

  function settingsView() {
    const standalone = isStandalone();
    const themeOptions = [['system', 'Авто'], ['light', 'Светлая'], ['dark', 'Тёмная']];
    const exerciseCount = allExercises().length;
    return `
      ${draft ? renderActiveBanner() : ''}
      <section class="settings-group">
        <h2 class="settings-group-title">Оформление</h2>
        <div class="card settings-card">
          <div class="setting-row col">
            <div class="setting-copy">
              <strong>Тема</strong>
              <span>Выберите оформление интерфейса</span>
            </div>
            <div class="segmented" role="radiogroup" aria-label="Тема оформления">
              ${themeOptions.map(([value, label]) => `
                <button class="${state.settings.theme === value ? 'active' : ''}" type="button" role="radio" aria-checked="${state.settings.theme === value}" data-action="set-theme" data-theme="${value}">${label}</button>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="settings-group">
        <h2 class="settings-group-title">Тренировки</h2>
        <div class="card settings-card">
          <div class="setting-row">
            <div class="setting-copy">
              <strong>Цель на неделю</strong>
              <span>${state.settings.weeklyGoal} ${plural(state.settings.weeklyGoal, ['тренировка', 'тренировки', 'тренировок'])}</span>
            </div>
            <div class="stepper" role="group" aria-label="Цель тренировок на неделю">
              <button type="button" data-action="goal-dec" aria-label="Уменьшить цель" ${state.settings.weeklyGoal <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
              <span class="stepper-value">${state.settings.weeklyGoal}</span>
              <button type="button" data-action="goal-inc" aria-label="Увеличить цель" ${state.settings.weeklyGoal >= 7 ? 'disabled' : ''}>${icon('plus')}</button>
            </div>
          </div>
          <div class="divider"></div>
          <div class="setting-row">
            <div class="setting-copy">
              <strong>Отдых между подходами</strong>
              <span>${formatRestDuration(state.settings.restSeconds)}</span>
            </div>
            <div class="stepper" role="group" aria-label="Длительность отдыха">
              <button type="button" data-action="rest-dec" aria-label="Уменьшить отдых" ${state.settings.restSeconds <= 30 ? 'disabled' : ''}>${icon('minus')}</button>
              <span class="stepper-value">${formatClock(state.settings.restSeconds)}</span>
              <button type="button" data-action="rest-inc" aria-label="Увеличить отдых" ${state.settings.restSeconds >= 300 ? 'disabled' : ''}>${icon('plus')}</button>
            </div>
          </div>
          <div class="divider"></div>
          <button class="nav-row" type="button" data-action="open-catalog">
            <span class="row-icon">${icon('dumbbell')}</span>
            <span class="nav-row-copy">
              <strong>Справочник упражнений</strong>
              <span>${exerciseCount} ${plural(exerciseCount, ['упражнение', 'упражнения', 'упражнений'])}</span>
            </span>
            ${icon('chevronRight', 'row-chevron')}
          </button>
        </div>
      </section>

      <section class="settings-group">
        <h2 class="settings-group-title">Сигналы</h2>
        <div class="card settings-card">
          <div class="setting-row">
            <div class="setting-copy">
              <strong>Звук таймера</strong>
              <span>Сигнал в конце отдыха</span>
            </div>
            <button class="switch" type="button" role="switch" aria-checked="${state.settings.sound}" aria-label="Звук таймера" data-action="toggle-sound"></button>
          </div>
          <div class="divider"></div>
          <div class="setting-row">
            <div class="setting-copy">
              <strong>Вибрация</strong>
              <span>Короткая вибрация после отдыха</span>
            </div>
            <button class="switch" type="button" role="switch" aria-checked="${state.settings.vibration}" aria-label="Вибрация" data-action="toggle-vibration"></button>
          </div>
        </div>
      </section>

      <section class="settings-group">
        <h2 class="settings-group-title">Приложение</h2>
        <div class="card settings-card">
          <button class="nav-row" type="button" data-action="install-app" ${standalone ? 'disabled' : ''}>
            <span class="row-icon">${icon(standalone ? 'check' : 'smartphone')}</span>
            <span class="nav-row-copy">
              <strong>${standalone ? 'Приложение установлено' : 'Установить на телефон'}</strong>
              <span>${standalone ? 'Вы открываете «Форму» как приложение' : 'Добавить на главный экран Android'}</span>
            </span>
            ${standalone ? '' : icon('chevronRight', 'row-chevron')}
          </button>
          <div class="divider"></div>
          <button class="nav-row" type="button" data-action="export-data">
            <span class="row-icon">${icon('download')}</span>
            <span class="nav-row-copy">
              <strong>Скачать резервную копию</strong>
              <span>Тренировки, шаблоны и замеры в JSON</span>
            </span>
            ${icon('chevronRight', 'row-chevron')}
          </button>
          <div class="divider"></div>
          <button class="nav-row" type="button" data-action="import-trigger">
            <span class="row-icon">${icon('upload')}</span>
            <span class="nav-row-copy">
              <strong>Загрузить из файла</strong>
              <span>Восстановить данные из копии</span>
            </span>
            ${icon('chevronRight', 'row-chevron')}
          </button>
          <div class="divider"></div>
          <button class="nav-row danger" type="button" data-action="reset-data">
            <span class="row-icon">${icon('refresh')}</span>
            <span class="nav-row-copy">
              <strong>Сбросить все данные</strong>
              <span>Удалить тренировки, настройки и замеры</span>
            </span>
            ${icon('chevronRight', 'row-chevron')}
          </button>
        </div>
      </section>

      <p class="version-note">Форма ${APP_VERSION} · Работает офлайн<br>Данные хранятся только на этом устройстве</p>
      <input id="import-file" type="file" accept="application/json,.json" hidden>
    `;
  }

  // ---------------------------------------------------------------------------
  // View — active workout
  // ---------------------------------------------------------------------------

  function renderSetRow(exercise, set, index) {
    const done = Boolean(set.done);
    return `
      <div class="set-row ${done ? 'is-done' : ''}" data-set-row data-ex-id="${esc(exercise.id)}" data-set-id="${esc(set.id)}">
        <span class="set-num">${index + 1}</span>
        <input class="set-input" type="number" inputmode="decimal" min="0" step="0.5" placeholder="0" value="${formatInputNumber(set.weight)}" data-input="set-weight" data-ex-id="${esc(exercise.id)}" data-set-id="${esc(set.id)}" aria-label="Вес, подход ${index + 1}" autocomplete="off">
        <input class="set-input" type="number" inputmode="numeric" min="0" step="1" placeholder="0" value="${set.reps > 0 ? Math.round(set.reps) : ''}" data-input="set-reps" data-ex-id="${esc(exercise.id)}" data-set-id="${esc(set.id)}" aria-label="Повторения, подход ${index + 1}" autocomplete="off">
        <button class="set-check" type="button" data-action="toggle-set" data-ex-id="${esc(exercise.id)}" data-set-id="${esc(set.id)}" aria-pressed="${done}" aria-label="${done ? 'Снять отметку с подхода' : 'Отметить подход выполненным'} ${index + 1}">${icon('check')}</button>
        <button class="set-remove" type="button" data-action="remove-set" data-ex-id="${esc(exercise.id)}" data-set-id="${esc(set.id)}" aria-label="Удалить подход ${index + 1}">${icon('x')}</button>
      </div>
    `;
  }

  function renderExerciseCard(exercise) {
    const previous = previousSetsFor(exercise.exerciseId, draft ? draft.startedAt : Infinity);
    const lastPrevious = previous.length ? previous[previous.length - 1] : null;
    const subtitle = `${muscleLabel(exercise.muscle)}${lastPrevious ? ` · прошлый раз ${performanceLabel(lastPrevious.weight, lastPrevious.reps)}` : ''}`;
    const libraryExercise = findExercise(exercise.exerciseId) || { name: exercise.name, image: '' };
    return `
      <section class="ex-card" id="ex-${esc(exercise.id)}">
        <div class="ex-head">
          <button class="ex-thumb-button" type="button" data-action="open-exercise-image" data-exercise-id="${esc(exercise.exerciseId)}" aria-label="Открыть изображение упражнения «${esc(exercise.name)}»">
            ${renderExerciseThumb(libraryExercise, 'ex-thumb-md')}
          </button>
          <div class="ex-head-copy">
            <h3 class="ex-name">${esc(exercise.name)}</h3>
            <p class="ex-sub">${esc(subtitle)}</p>
          </div>
          <button class="ex-remove" type="button" data-action="remove-exercise" data-ex-id="${esc(exercise.id)}" aria-label="Удалить упражнение «${esc(exercise.name)}»">${icon('trash')}</button>
        </div>
        <div class="set-row set-head" aria-hidden="true">
          <span>№</span><span>Вес, кг</span><span>Повт.</span><span></span><span></span>
        </div>
        <div class="set-rows">
          ${exercise.sets.length
            ? exercise.sets.map((set, index) => renderSetRow(exercise, set, index)).join('')
            : `<p class="set-empty">Подходов пока нет — добавьте первый.</p>`}
        </div>
        <button class="add-set" type="button" data-action="add-set" data-ex-id="${esc(exercise.id)}">${icon('plus')} Добавить подход</button>
      </section>
    `;
  }

  function renderRestBar() {
    if (!draft || draft.backdated || !draft.restTimer) return '';
    const remaining = Math.max(0, (draft.restTimer.endsAt - Date.now()) / 1000);
    const progress = clamp((remaining / draft.restTimer.duration) * 100, 0, 100);
    return `
      <div class="rest-bar" id="rest-bar" role="timer" aria-label="Таймер отдыха">
        <div class="rest-info"><span>Отдых</span><strong id="rest-time">${formatClock(remaining)}</strong></div>
        <div class="rest-actions">
          <button class="rest-btn" type="button" data-action="rest-plus">+15 с</button>
          <button class="rest-btn accent" type="button" data-action="rest-skip">Пропустить</button>
        </div>
        <div class="rest-progress" aria-hidden="true"><span id="rest-fill" style="width:${progress}%"></span></div>
      </div>
    `;
  }

  function workoutView() {
    const stats = getDraftStats();
    const isEditing = Boolean(draft.editingWorkoutId);
    const isPast = Boolean(draft.backdated || isEditing);
    const durationMin = isPast
      ? clampInt(draft.durationMin, MIN_PAST_DURATION_MIN, MAX_PAST_DURATION_MIN, 60)
      : null;
    const elapsed = (Date.now() - draft.startedAt) / 1000;
    const pastLabel = isPast ? `${formatCompactDate(draft.startedAt)} · ${formatTime(draft.startedAt)} · ${durationMin} мин` : '';
    const stateLabel = isEditing ? 'редактирование' : isPast ? 'прошлая тренировка' : 'идёт тренировка';
    return `
      <header class="workout-topbar">
        <button class="icon-btn" type="button" data-action="minimize-workout" aria-label="Свернуть тренировку">${icon('chevronLeft')}</button>
        <span class="workout-state ${isPast ? 'is-past' : ''}"><span class="${isPast ? 'past-dot' : 'live-dot'}" aria-hidden="true"></span>${stateLabel}</span>
        <button class="icon-btn" type="button" data-action="open-workout-menu" aria-label="Меню тренировки">${icon('more')}</button>
      </header>
      <main class="workout-main">
        <section class="workout-hero">
          <p class="eyebrow">${formatWeekdayDate(draft.startedAt)}</p>
          <input class="workout-name-input" type="text" data-input="workout-name" value="${esc(draft.name)}" placeholder="Тренировка" maxlength="40" aria-label="Название тренировки" autocomplete="off">
          ${isPast ? `
            <button class="past-info" type="button" data-action="edit-past-details" aria-label="Изменить дату, время и длительность тренировки">
              ${icon('calendar')}
              <span>${esc(pastLabel)}</span>
              ${icon('edit', 'past-info-edit')}
            </button>
          ` : ''}
          <div class="workout-metrics">
            ${isPast ? '' : `<span class="metric-pill">${icon('timer')}<b id="workout-timer">${formatClock(elapsed)}</b></span>`}
            <span class="metric-pill">${icon('layers')}<span>${stats.exerciseCount} ${plural(stats.exerciseCount, ['упражнение', 'упражнения', 'упражнений'])}</span></span>
            <span class="metric-pill">${icon('dumbbell')}<span><b id="workout-volume">${fmtVolume(stats.actualVolume)}</b> кг</span></span>
          </div>
          ${isEditing ? `<p class="edit-note">${icon('info')}<span>Изменения вступят в силу после нажатия «Сохранить».</span></p>` : ''}
        </section>
        <div class="workout-exercises">
          ${draft.exercises.length
            ? draft.exercises.map(renderExerciseCard).join('')
            : `<div class="empty workout-empty">
                <div class="empty-icon">${icon('dumbbell')}</div>
                <h3>Добавьте первое упражнение</h3>
                <p>${isPast
                  ? 'Выберите упражнения, которые были выполнены, и заполните подходы. Дату и длительность можно изменить в любой момент.'
                  : 'Выберите упражнение из справочника или создайте своё. Количество подходов можно менять в любой момент.'}</p>
                <button class="btn btn-primary" type="button" data-action="open-exercise-picker">${icon('plus')} Добавить упражнение</button>
              </div>`}
        </div>
        ${draft.exercises.length ? `<button class="add-exercise-btn" type="button" data-action="open-exercise-picker">${icon('plus')} Добавить упражнение</button>` : ''}
      </main>
      ${renderRestBar()}
      <footer class="finish-bar">
        <div class="finish-summary">
          <strong>${stats.doneSets} из ${stats.totalSets}</strong>
          <span>подходов отмечено</span>
        </div>
        <button class="btn btn-primary" type="button" data-action="finish-workout">${icon('check')} ${isPast ? 'Сохранить' : 'Завершить'}</button>
      </footer>
    `;
  }

  // ---------------------------------------------------------------------------
  // Sheets
  // ---------------------------------------------------------------------------

  function startOption(template, action = 'start-template') {
    const count = template.exercises.length;
    return `
      <button class="start-option" type="button" data-action="${action}" data-template-id="${esc(template.id)}">
        <span class="start-icon">${icon(template.icon || 'dumbbell')}</span>
        <span class="start-copy">
          <strong>${esc(template.name)}</strong>
          <small>${count} ${plural(count, ['упражнение', 'упражнения', 'упражнений'])} · ${templateMinutes(template)} мин</small>
        </span>
        ${icon('chevronRight', 'start-chevron')}
      </button>
    `;
  }

  function openStartSheet() {
    if (draft) {
      ui.screen = 'workout';
      renderView({ scroll: 'top' });
      return;
    }
    const customTemplates = state.templates.map((template) => `
      <div class="start-row">
        ${startOption(template)}
        <button class="icon-btn ghost sm" type="button" data-action="delete-template" data-id="${esc(template.id)}" aria-label="Удалить шаблон «${esc(template.name)}»">${icon('trash')}</button>
      </div>
    `).join('');
    openSheet({
      kicker: 'Новая тренировка',
      title: 'С чего начнём?',
      body: `
        <p class="sheet-lead">Выберите готовую программу или начните с пустой тренировки. Подходы, вес и отдых можно менять по ходу.</p>
        <button class="start-option start-option-blank" type="button" data-action="start-blank">
          <span class="start-icon">${icon('plus')}</span>
          <span class="start-copy"><strong>Пустая тренировка</strong><small>Собрать с нуля</small></span>
          ${icon('chevronRight', 'start-chevron')}
        </button>
        ${customTemplates ? `<h3 class="sheet-section-title">Мои шаблоны</h3><div class="start-list">${customTemplates}</div>` : ''}
        <h3 class="sheet-section-title">Программы</h3>
        <div class="start-list">${BUILTIN_TEMPLATES.map((template) => startOption(template)).join('')}</div>
      `
    });
  }

  function openExercisePicker(mode = 'add') {
    if (mode === 'add' && !draft) return;
    ui.picker = { mode, query: '', muscle: 'all' };
    openSheet({
      kicker: mode === 'add' ? 'Тренировка' : 'Справочник',
      title: mode === 'add' ? 'Добавить упражнение' : 'Упражнения',
      body: `
        <div class="picker-tools">
          <label class="search-box">
            ${icon('search')}
            <input type="search" id="picker-search" data-input="picker-search" placeholder="Поиск по названию" aria-label="Поиск упражнений" autocomplete="off">
          </label>
          ${mode === 'add' ? `<button class="btn btn-secondary btn-compact" type="button" data-action="open-custom-exercise">${icon('plus')} Своё</button>` : ''}
        </div>
        <div class="chips" id="picker-chips">${pickerChipsHtml()}</div>
        <div id="picker-list">${pickerListHtml()}</div>
      `
    });
  }

  function pickerChipsHtml() {
    const chips = [{ id: 'all', label: 'Все' }, ...MUSCLE_ORDER.map((muscle) => ({ id: muscle, label: MUSCLES[muscle] }))];
    return chips.map((chip) => `
      <button class="chip ${ui.picker.muscle === chip.id ? 'active' : ''}" type="button" data-action="picker-muscle" data-muscle="${chip.id}" aria-pressed="${ui.picker.muscle === chip.id}">${chip.label}</button>
    `).join('');
  }

  function pickerListHtml() {
    const mode = ui.picker.mode;
    const query = ui.picker.query.trim().toLowerCase();
    const exercises = allExercises().filter((exercise) => {
      if (ui.picker.muscle !== 'all' && exercise.muscle !== ui.picker.muscle) return false;
      return !query || exercise.name.toLowerCase().includes(query);
    });
    if (!exercises.length) {
      return `
        <div class="pick-empty">
          <span class="card-empty-icon">${icon('search')}</span>
          <p>Ничего не найдено. Попробуйте изменить запрос или группу мышц.</p>
          ${mode === 'add' ? `<button class="btn btn-secondary" type="button" data-action="open-custom-exercise">${icon('plus')} Своё упражнение</button>` : ''}
        </div>
      `;
    }
    const order = [...MUSCLE_ORDER, 'other'];
    const groups = [];
    order.forEach((muscle) => {
      const items = exercises.filter((exercise) => exercise.muscle === muscle);
      if (items.length) groups.push({ muscle, items });
    });
    return groups.map((group) => `
      <section class="pick-group">
        <h3 class="pick-group-title">${MUSCLES[group.muscle] || MUSCLES.other}</h3>
        ${group.items.map((exercise) => {
          const added = mode === 'add' && draft ? draft.exercises.some((item) => item.exerciseId === exercise.id) : false;
          const thumb = renderExerciseThumb(exercise, 'ex-thumb-sm');
          const copy = `
            <span class="pick-name">
              <strong>${esc(exercise.name)}</strong>
              <small>${esc(exercise.equipment)}${exercise.custom ? ' · своё' : ''}</small>
            </span>
          `;
          if (mode === 'add') {
            return `
              <button class="pick-row" type="button" data-action="add-exercise" data-id="${esc(exercise.id)}" ${added ? 'disabled' : ''}>
                ${thumb}${copy}
                <span class="pick-add ${added ? 'is-added' : ''}">${icon(added ? 'check' : 'plus')}</span>
              </button>
            `;
          }
          if (exercise.custom) {
            return `
              <div class="pick-row pick-row-custom">
                <button class="pick-main" type="button" data-action="open-exercise-image" data-exercise-id="${esc(exercise.id)}" aria-label="Открыть изображение упражнения «${esc(exercise.name)}»">
                  ${thumb}${copy}
                </button>
                <button class="icon-btn ghost sm" type="button" data-action="edit-custom-exercise" data-id="${esc(exercise.id)}" aria-label="Редактировать упражнение «${esc(exercise.name)}»">${icon('edit')}</button>
              </div>
            `;
          }
          return `
            <button class="pick-row" type="button" data-action="open-exercise-image" data-exercise-id="${esc(exercise.id)}" aria-label="Открыть изображение упражнения «${esc(exercise.name)}»">
              ${thumb}${copy}
              <span class="pick-add">${icon('image')}</span>
            </button>
          `;
        }).join('')}
      </section>
    `).join('');
  }

  function openCustomExerciseForm(exerciseId = null) {
    const editing = exerciseId
      ? state.customExercises.find((exercise) => exercise.id === exerciseId) || null
      : null;
    const currentImage = editing ? normalizeExerciseImage(editing.image) : '';
    openSheet({
      kicker: 'Свой справочник',
      title: editing ? 'Редактировать упражнение' : 'Новое упражнение',
      body: `
        <form class="form-stack" data-form="custom-exercise" data-exercise-id="${editing ? esc(editing.id) : ''}" novalidate>
          <div class="exercise-image-field">
            <div class="custom-image-preview" id="custom-image-preview">
              ${currentImage
                ? `<img src="${esc(currentImage)}" alt="Изображение упражнения">`
                : `<div class="custom-image-placeholder">${icon('camera')}<span>Добавьте фото упражнения</span></div>`}
            </div>
            <div class="exercise-image-actions">
              <label class="btn btn-secondary btn-compact image-upload-btn">
                ${icon('camera')} Выбрать фото
                <input id="custom-exercise-image" type="file" accept="image/*" hidden>
              </label>
              <button class="btn btn-ghost btn-compact" type="button" data-action="remove-exercise-image" ${currentImage ? '' : 'hidden'}>${icon('x')} Убрать</button>
            </div>
            <p class="form-hint">JPG, PNG или WebP. Фото уменьшится до 640 px по длинной стороне и сохранится только на этом устройстве.</p>
            <input type="hidden" name="image" value="${esc(currentImage)}">
          </div>
          <label class="field-label">Название
            <input class="input" type="text" name="name" maxlength="40" placeholder="Например, Тяга Т-грифа" value="${editing ? esc(editing.name) : ''}" autocomplete="off" required>
          </label>
          <label class="field-label">Группа мышц
            <select class="input" name="muscle">
              ${MUSCLE_ORDER.map((muscle) => `<option value="${muscle}" ${editing && editing.muscle === muscle ? 'selected' : ''}>${MUSCLES[muscle]}</option>`).join('')}
            </select>
          </label>
          <label class="field-label">Инвентарь
            <input class="input" type="text" name="equipment" maxlength="30" placeholder="Штанга, гантели, свой вес…" value="${editing ? esc(editing.equipment) : ''}" autocomplete="off">
          </label>
          <p class="form-hint">${editing
            ? 'Изменения применятся к упражнению в справочнике, тренировках и истории.'
            : 'Упражнение сохранится в вашем справочнике и сразу добавится в тренировку.'}</p>
          <div class="sheet-actions">
            <button class="btn btn-primary btn-block" type="submit">${icon('check')} ${editing ? 'Сохранить изменения' : 'Добавить упражнение'}</button>
            ${editing
              ? `<button class="btn btn-ghost btn-block" type="button" data-action="open-exercise-image" data-exercise-id="${esc(editing.id)}">Назад к упражнению</button>`
              : `<button class="btn btn-ghost btn-block" type="button" data-action="open-exercise-picker">Назад к списку</button>`}
          </div>
        </form>
      `
    });
  }

  function openWorkoutMenu() {
    if (!draft) return;
    const isEditing = Boolean(draft.editingWorkoutId);
    const isPast = Boolean(draft.backdated || isEditing);
    const canSave = draft.exercises.length > 0;
    openSheet({
      kicker: isEditing ? 'Редактирование' : isPast ? 'Прошлая тренировка' : 'Тренировка',
      title: 'Действия',
      body: `
        <div class="menu-list">
          ${isPast ? `
            <button class="nav-row" type="button" data-action="edit-past-details">
              <span class="row-icon">${icon('calendar')}</span>
              <span class="nav-row-copy">
                <strong>Изменить дату и время</strong>
                <span>Дата, время начала и длительность</span>
              </span>
              ${icon('chevronRight', 'row-chevron')}
            </button>
            <div class="divider"></div>
          ` : ''}
          <button class="nav-row" type="button" data-action="save-template" ${canSave ? '' : 'disabled'}>
            <span class="row-icon">${icon('layers')}</span>
            <span class="nav-row-copy">
              <strong>Сохранить как шаблон</strong>
              <span>${canSave ? 'Пригодится для следующих тренировок' : 'Сначала добавьте упражнения'}</span>
            </span>
            ${icon('chevronRight', 'row-chevron')}
          </button>
          <div class="divider"></div>
          <button class="nav-row danger" type="button" data-action="discard-workout">
            <span class="row-icon">${icon('trash')}</span>
            <span class="nav-row-copy">
              <strong>${isEditing ? 'Отменить редактирование' : isPast ? 'Отменить добавление' : 'Отменить тренировку'}</strong>
              <span>${isEditing ? 'Изменения не сохранятся' : isPast ? 'Прошлая тренировка не сохранится' : 'Данные не сохранятся'}</span>
            </span>
          </button>
        </div>
      `
    });
  }

  function openSaveTemplateForm() {
    if (!draft) return;
    if (!draft.exercises.length) {
      toast('Сначала добавьте хотя бы одно упражнение');
      return;
    }
    const suggestedName = (draft.name || '').trim() || 'Мой шаблон';
    openSheet({
      kicker: 'Шаблон',
      title: 'Сохранить как шаблон',
      body: `
        <p class="sheet-lead">Количество подходов и упражнений сохранится. Вес в шаблон не записывается — в следующий раз он подставится из истории.</p>
        <form class="form-stack" data-form="save-template" novalidate>
          <label class="field-label">Название шаблона
            <input class="input" type="text" name="name" value="${esc(suggestedName)}" maxlength="40" autocomplete="off" required>
          </label>
          <div class="sheet-actions">
            <button class="btn btn-primary btn-block" type="submit">${icon('check')} Сохранить шаблон</button>
            <button class="btn btn-secondary btn-block" type="button" data-action="open-workout-menu">Назад</button>
          </div>
        </form>
      `
    });
  }

  function openDiscardConfirm() {
    if (!draft) return;
    const stats = getDraftStats();
    const isEditing = Boolean(draft.editingWorkoutId);
    const isPast = Boolean(draft.backdated || isEditing);
    const title = isEditing ? 'Отменить редактирование?' : isPast ? 'Отменить добавление?' : 'Отменить тренировку?';
    const continueLabel = isEditing ? 'Вернуться к редактированию' : isPast ? 'Вернуться к тренировке' : 'Продолжить тренировку';
    const discardLabel = isEditing ? 'Отменить редактирование' : isPast ? 'Отменить добавление' : 'Отменить тренировку';
    openSheet({
      kicker: 'Отмена',
      title,
      body: `
        <p class="sheet-lead">${isEditing
          ? 'Введённые изменения не сохранятся. Исходная тренировка останется без изменений.'
          : stats.actualSets > 0
            ? 'Введённые подходы не сохранятся. Это действие нельзя отменить.'
            : (isPast ? 'Прошлая тренировка ещё не содержит данных. Её можно будет добавить заново.' : 'Тренировка ещё не содержит данных. Её можно будет начать заново.')}</p>
        <div class="sheet-actions">
          <button class="btn btn-primary btn-block" type="button" data-action="close-sheet">${continueLabel}</button>
          <button class="btn btn-ghost btn-danger-text btn-block" type="button" data-action="discard-confirm">${icon('trash')} ${discardLabel}</button>
        </div>
      `
    });
  }

  function openFinishFlow() {
    if (!draft) return;
    const stats = getDraftStats();
    const isEditing = Boolean(draft.editingWorkoutId);
    const isPast = Boolean(draft.backdated || isEditing);
    const continueLabel = isEditing ? 'Вернуться к редактированию' : isPast ? 'Вернуться к тренировке' : 'Продолжить тренировку';
    const saveTitle = isEditing ? 'Сохранить изменения?' : isPast ? 'Сохранить тренировку?' : 'Завершить тренировку?';
    const kicker = isEditing ? 'Редактирование' : isPast ? 'Сохранение' : 'Завершение';
    if (stats.actualSets === 0) {
      openSheet({
        kicker,
        title: isPast ? 'Сохранить без подходов?' : 'Завершить без подходов?',
        body: `
          <p class="sheet-lead">${isEditing
            ? 'В тренировке не осталось подходов. Изменения не будут сохранены; чтобы удалить запись, используйте «Удалить тренировку» в её карточке.'
            : `Вы ещё не заполнили ни одного подхода. ${isPast ? 'Прошлая тренировка не будет сохранена.' : 'Тренировка не будет сохранена.'}`}</p>
          <div class="sheet-actions">
            <button class="btn btn-primary btn-block" type="button" data-action="close-sheet">${continueLabel}</button>
            <button class="btn btn-ghost btn-danger-text btn-block" type="button" data-action="discard-confirm">${icon('trash')} ${isEditing ? 'Отменить редактирование' : isPast ? 'Закрыть без сохранения' : 'Завершить без сохранения'}</button>
          </div>
        `
      });
      return;
    }

    const pendingCount = stats.pendingSets;
    if (pendingCount > 0) {
      const doneText = stats.doneSets > 0
        ? `Отмечено ${stats.doneSets} ${plural(stats.doneSets, ['подход', 'подхода', 'подходов'])}. `
        : '';
      const pendingText = `Ещё ${pendingCount} ${plural(pendingCount, ['подход', 'подхода', 'подходов'])} ${pendingCount === 1 ? 'заполнен' : 'заполнено'}, но ${pendingCount === 1 ? 'не отмечен' : 'не отмечены'}.`;
      openSheet({
        kicker,
        title: saveTitle,
        body: `
          <p class="sheet-lead">${doneText}${pendingText} Что сохранить?</p>
          <div class="sheet-actions">
            <button class="btn btn-primary btn-block" type="button" data-action="finish-save-all">${icon('check')} Сохранить все (${stats.actualSets})</button>
            ${stats.doneSets > 0 ? `<button class="btn btn-secondary btn-block" type="button" data-action="finish-confirm">${icon('check')} Только отмеченные (${stats.doneSets})</button>` : ''}
            <button class="btn btn-ghost btn-block" type="button" data-action="close-sheet">${continueLabel}</button>
          </div>
        `
      });
      return;
    }

    const elapsed = isPast
      ? clampInt(draft.durationMin, MIN_PAST_DURATION_MIN, MAX_PAST_DURATION_MIN, 60) * 60
      : (Date.now() - draft.startedAt) / 1000;
    const name = (draft.name || '').trim() || 'Тренировка';
    openSheet({
      kicker,
      title: saveTitle,
      body: `
        <p class="sheet-lead">${isEditing
          ? `Изменения тренировки «${esc(name)}» за ${formatDayMonthGenitive(draft.startedAt)} будут сохранены.`
          : isPast
            ? `Тренировка «${esc(name)}» за ${formatDayMonthGenitive(draft.startedAt)} будет добавлена в журнал.`
            : `Тренировка «${esc(name)}» будет сохранена в журнале.`}</p>
        <div class="finish-preview">
          <div><strong>${isPast ? formatDuration(elapsed) : formatClock(elapsed)}</strong><span>время</span></div>
          <div><strong>${stats.doneSets}</strong><span>подходов</span></div>
          <div><strong>${fmtVolume(stats.doneVolume)}</strong><span>кг объём</span></div>
        </div>
        <div class="sheet-actions">
          <button class="btn btn-primary btn-block" type="button" data-action="finish-confirm">${icon('check')} ${isEditing ? 'Сохранить изменения' : isPast ? 'Сохранить в историю' : 'Сохранить и завершить'}</button>
          <button class="btn btn-ghost btn-block" type="button" data-action="close-sheet">${continueLabel}</button>
        </div>
      `
    });
  }

  function openFinishSummary(workout, newPrs, { backdated = false, edited = false } = {}) {
    const prText = newPrs.slice(0, 3).map((record) => `${esc(record.name)} — ${fmtNumber(record.weight)} кг × ${record.reps}`).join(' · ');
    const pastLabel = formatDayMonthGenitive(workout.startedAt);
    const title = edited ? 'Изменения сохранены' : backdated ? 'Тренировка добавлена' : 'Тренировка завершена';
    const successTitle = edited ? 'Тренировка обновлена' : backdated ? 'Запись добавлена' : 'Отличная работа!';
    const successCopy = edited
      ? `«${esc(workout.name)}» за ${pastLabel} обновлена.`
      : backdated
        ? `«${esc(workout.name)}» за ${pastLabel} добавлена в журнал.`
        : `«${esc(workout.name)}» сохранена в журнале.`;
    openSheet({
      kicker: 'Готово',
      title,
      body: `
        <div class="success-hero">
          <div class="success-badge">${icon('check')}</div>
          <h3 class="success-title">${successTitle}</h3>
          <p class="success-copy">${successCopy}</p>
        </div>
        <div class="summary-grid">
          <div><span>Время</span><strong>${formatDuration(workout.durationSec)}</strong></div>
          <div><span>Подходы</span><strong>${workout.totalSets}</strong></div>
          <div><span>Объём</span><strong>${fmtVolume(workout.totalVolume)} кг</strong></div>
          <div><span>Упражнения</span><strong>${workout.exercises.length}</strong></div>
        </div>
        ${!edited && newPrs.length ? `
          <div class="pr-callout">
            ${icon('trophy')}
            <div>
              <strong>${newPrs.length === 1 ? 'Новый личный рекорд' : 'Новые личные рекорды'}</strong>
              <span>${prText}${newPrs.length > 3 ? ` и ещё ${newPrs.length - 3}` : ''}</span>
            </div>
          </div>
        ` : ''}
        <div class="sheet-actions">
          <button class="btn btn-primary btn-block" type="button" data-action="finish-to-history">Открыть историю</button>
          <button class="btn btn-secondary btn-block" type="button" data-action="close-sheet">Готово</button>
        </div>
      `
    });
  }

  function openWorkoutDetail(workoutId) {
    const workout = state.workouts.find((item) => item.id === workoutId);
    if (!workout) {
      closeSheet();
      toast('Тренировка не найдена');
      return;
    }
    const editable = isEditablePastWorkout(workout);
    openSheet({
      kicker: 'Тренировка',
      title: workout.name,
      body: `
        <p class="sheet-lead">${formatDayMonthYear(workout.startedAt)} · ${formatTime(workout.startedAt)} · ${formatDuration(workout.durationSec)}</p>
        <div class="summary-grid">
          <div><span>Время</span><strong>${formatDuration(workout.durationSec)}</strong></div>
          <div><span>Подходы</span><strong>${workout.totalSets}</strong></div>
          <div><span>Объём</span><strong>${fmtVolume(workout.totalVolume)} кг</strong></div>
          <div><span>Упражнения</span><strong>${workout.exercises.length}</strong></div>
        </div>
        ${workout.exercises.map((exercise) => {
          const libraryExercise = findExercise(exercise.exerciseId) || { name: exercise.name, image: '' };
          return `
            <section class="detail-ex">
              <div class="detail-ex-head">
                ${renderExerciseThumb(libraryExercise, 'ex-thumb-sm')}
                <h3>${esc(exercise.name)}</h3>
                <span class="detail-ex-count">${exercise.sets.length} ${plural(exercise.sets.length, ['подход', 'подхода', 'подходов'])}</span>
              </div>
              <div class="detail-sets">
                ${exercise.sets.map((set, index) => `
                  <div class="detail-set">
                    <span class="detail-set-num">${index + 1}</span>
                    <span>${performanceLabel(set.weight, set.reps)}</span>
                  </div>
                `).join('')}
              </div>
            </section>
          `;
        }).join('')}
        <div class="sheet-actions">
          ${editable ? `<button class="btn btn-primary btn-block" type="button" data-action="edit-workout" data-id="${esc(workout.id)}">${icon('edit')} Редактировать тренировку</button>` : ''}
          <button class="btn btn-secondary btn-block" type="button" data-action="export-pdf-workout" data-id="${esc(workout.id)}" title="В окне печати выберите «Сохранить как PDF»">${icon('download')} Экспортировать в PDF</button>
          <button class="btn btn-ghost btn-danger-text btn-block" type="button" data-action="delete-workout" data-id="${esc(workout.id)}">${icon('trash')} Удалить тренировку</button>
        </div>
      `
    });
  }

  function openDeleteWorkoutConfirm(workoutId) {
    const workout = state.workouts.find((item) => item.id === workoutId);
    if (!workout) return;
    const cancelsEdit = Boolean(draft && draft.editingWorkoutId === workoutId);
    openSheet({
      kicker: 'Удаление',
      title: 'Удалить тренировку?',
      body: `
        <p class="sheet-lead">«${esc(workout.name)}» от ${formatDayMonthYear(workout.startedAt)} будет удалена из истории и статистики.${cancelsEdit ? ' Несохранённые изменения этой тренировки также будут потеряны.' : ''} Это действие нельзя отменить.</p>
        <div class="sheet-actions">
          <button class="btn btn-secondary btn-block" type="button" data-action="open-workout" data-id="${esc(workout.id)}">Назад</button>
          <button class="btn btn-ghost btn-danger-text btn-block" type="button" data-action="delete-workout-confirm" data-id="${esc(workout.id)}">${icon('trash')} Удалить</button>
        </div>
      `
    });
  }

  function openExerciseImageSheet(exerciseId) {
    const exercise = findExercise(exerciseId);
    if (!exercise) {
      toast('Упражнение не найдено');
      return;
    }
    const image = typeof exercise.image === 'string' ? exercise.image : '';
    const isCustom = Boolean(exercise.custom);
    openSheet({
      kicker: 'Упражнение',
      title: exercise.name,
      body: `
        <div class="ex-viewer">
          <div class="ex-viewer-media">
            ${image
              ? `<img src="${esc(image)}" alt="Изображение упражнения «${esc(exercise.name)}»">`
              : `<div class="ex-viewer-placeholder">${icon('camera')}<span>${isCustom ? 'У этого упражнения пока нет изображения' : 'Изображение недоступно'}</span></div>`}
          </div>
          <div class="ex-viewer-tags">
            <span class="ex-viewer-tag">${esc(muscleLabel(exercise.muscle))}</span>
            <span class="ex-viewer-tag">${esc(exercise.equipment)}</span>
            ${isCustom ? '<span class="ex-viewer-tag">Своё упражнение</span>' : ''}
          </div>
          <p class="ex-viewer-note">${isCustom
            ? (image ? 'Ваше изображение хранится только на этом устройстве.' : 'Добавьте своё фото — оно появится в справочнике и во время тренировки.')
            : 'Изображение: free-exercise-db · общественное достояние.'}</p>
          ${isCustom ? `
            <div class="sheet-actions">
              <button class="btn btn-primary btn-block" type="button" data-action="edit-custom-exercise" data-id="${esc(exercise.id)}">${icon(image ? 'edit' : 'camera')} ${image ? 'Изменить упражнение' : 'Добавить изображение'}</button>
            </div>
          ` : ''}
        </div>
      `
    });
  }

  function changeCalendarMonth(delta) {
    const currentMonth = monthStart(new Date());
    const base = monthStart(ui.calendar.month || currentMonth);
    const next = new Date(base.getFullYear(), base.getMonth() + delta, 1);
    if (next.getTime() > currentMonth.getTime()) return;
    ui.calendar.month = next;
    ui.calendar.selectedDate = next.getFullYear() === currentMonth.getFullYear() && next.getMonth() === currentMonth.getMonth()
      ? todayKey()
      : null;
    openCalendarSheet(false);
  }

  function openCalendarSheet(resetToToday = true) {
    const now = new Date();
    if (resetToToday || !ui.calendar.month) {
      ui.calendar.month = monthStart(now);
      ui.calendar.selectedDate = todayKey();
    }
    const currentMonth = monthStart(now);
    const month = monthStart(ui.calendar.month || now);
    ui.calendar.month = month;
    const today = todayKey();
    const selectedDate = ui.calendar.selectedDate;
    const workoutsByDay = new Map();
    state.workouts.forEach((workout) => {
      const key = dateKey(workout.startedAt);
      if (!workoutsByDay.has(key)) workoutsByDay.set(key, []);
      workoutsByDay.get(key).push(workout);
    });
    workoutsByDay.forEach((items) => items.sort((a, b) => a.startedAt - b.startedAt));

    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const leading = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
    const cells = [];
    for (let index = 0; index < leading; index += 1) {
      cells.push('<span class="cal-day cal-day-empty" aria-hidden="true"></span>');
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
      const count = (workoutsByDay.get(key) || []).length;
      const future = key > today;
      const selected = key === selectedDate;
      const classes = ['cal-day', key === today ? 'today' : '', selected ? 'selected' : '', count ? 'has-workouts' : ''].filter(Boolean).join(' ');
      const dots = count > 0
        ? Array.from({ length: Math.min(count, 3) }, () => '<span class="cal-dot"></span>').join('')
        : '';
      const label = `${formatFullWeekdayDate(new Date(year, monthIndex, day, 12).getTime())}${count ? `, тренировок: ${count}` : ''}${future ? ', будущая дата' : ''}`;
      cells.push(`
        <button class="${classes}" type="button" data-action="calendar-day" data-date="${key}" ${future ? 'disabled' : ''} aria-pressed="${selected}" aria-label="${esc(label)}">
          <span class="cal-day-number">${day}</span>
          <span class="cal-day-dots" aria-hidden="true">${dots}</span>
        </button>
      `);
    }
    while (cells.length % 7 !== 0) {
      cells.push('<span class="cal-day cal-day-empty" aria-hidden="true"></span>');
    }

    let selectionHtml = '';
    if (selectedDate && isValidDateKey(selectedDate)) {
      const selected = dateFromKey(selectedDate);
      const selectedTime = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate(), 12).getTime();
      const items = workoutsByDay.get(selectedDate) || [];
      const countText = items.length
        ? `${items.length} ${plural(items.length, ['тренировка', 'тренировки', 'тренировок'])}`
        : 'тренировок нет';
      const list = items.map((workout) => {
        const editable = isEditablePastWorkout(workout);
        return `
          <div class="cal-workout-row">
            <button class="cal-workout" type="button" data-action="open-workout" data-id="${esc(workout.id)}">
              <span class="cal-workout-icon">${icon('dumbbell')}</span>
              <span class="cal-workout-copy">
                <strong>${esc(workout.name)}</strong>
                <small>${formatTime(workout.startedAt)} · ${workout.totalSets} ${plural(workout.totalSets, ['подход', 'подхода', 'подходов'])} · ${fmtVolume(workout.totalVolume)} кг</small>
              </span>
              ${icon('chevronRight', 'row-chevron')}
            </button>
            ${editable ? `<button class="icon-btn sm cal-workout-edit" type="button" data-action="edit-workout" data-id="${esc(workout.id)}" aria-label="Редактировать тренировку «${esc(workout.name)}»">${icon('edit')}</button>` : ''}
          </div>
        `;
      }).join('');
      let action = '';
      if (selectedDate < today) {
        if (draft) {
          const isEditing = Boolean(draft.editingWorkoutId);
          action = `
            <p class="calendar-note">${icon('info')}<span>${isEditing ? 'Сначала сохраните или отмените редактирование текущей тренировки, затем можно будет добавить прошлую.' : 'Сначала завершите или отмените активную тренировку, затем можно будет добавить прошлую.'}</span></p>
            <button class="btn btn-secondary btn-block" type="button" data-action="resume-workout">${isEditing ? 'Продолжить редактирование' : 'Продолжить активную тренировку'}</button>
          `;
        } else {
          action = `<button class="btn btn-primary btn-block calendar-add-btn" type="button" data-action="calendar-add" data-date="${esc(selectedDate)}">${icon('plus')} Добавить тренировку за ${formatDayMonthGenitive(selectedTime)}</button>`;
        }
      } else if (selectedDate === today) {
        action = `<p class="calendar-note">${icon('info')}<span>Тренировку за сегодня начните с главного экрана — она будет идти в реальном времени и сохранится автоматически.</span></p>`;
      }
      selectionHtml = `
        <div class="calendar-day-panel" aria-live="polite">
          <div class="calendar-day-head">
            <h3 class="calendar-day-heading">${formatFullWeekdayDate(selectedTime)}</h3>
            <span class="calendar-day-count">${countText}</span>
          </div>
          ${list ? `<div class="calendar-day-list">${list}</div>` : ''}
          ${action}
        </div>
      `;
    } else {
      selectionHtml = `
        <div class="calendar-day-panel">
          <p class="calendar-note">${icon('info')}<span>Выберите день в календаре, чтобы добавить тренировку или посмотреть записи.</span></p>
        </div>
      `;
    }

    openSheet({
      kicker: 'История',
      title: 'Календарь',
      body: `
        <p class="sheet-lead">Отмечайте пройденные дни, добавляйте и редактируйте тренировки за прошлые даты — они попадут в историю, объём и личные рекорды.</p>
        <div class="cal-nav">
          <button class="icon-btn ghost sm" type="button" data-action="calendar-prev" aria-label="Предыдущий месяц">${icon('chevronLeft')}</button>
          <strong class="cal-month-title">${formatMonthYear(month.getTime())}</strong>
          <button class="icon-btn ghost sm" type="button" data-action="calendar-next" aria-label="Следующий месяц" ${month.getTime() >= currentMonth.getTime() ? 'disabled' : ''}>${icon('chevronRight')}</button>
        </div>
        <div class="cal-weekdays" aria-hidden="true"><span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span></div>
        <div class="cal-grid" role="group" aria-label="Календарь: ${formatMonthYear(month.getTime())}">${cells.join('')}</div>
        <div class="cal-meta">
          <span class="cal-legend"><i></i> есть тренировки</span>
          <button class="text-btn" type="button" data-action="calendar-today">Сегодня</button>
        </div>
        ${selectionHtml}
      `
    });
  }

  function openCalendarAddSheet(dateValue) {
    if (draft) {
      toast('Сначала завершите активную тренировку');
      return;
    }
    if (!isValidDateKey(dateValue) || dateValue >= todayKey()) {
      toast('Выберите прошедшую дату');
      return;
    }
    ui.calendar.selectedDate = dateValue;
    const date = dateFromKey(dateValue);
    const dateTime = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12).getTime();
    const customTemplates = state.templates.length
      ? `<h3 class="sheet-section-title">Мои шаблоны</h3><div class="start-list">${state.templates.map((template) => startOption(template, 'past-start-template')).join('')}</div>`
      : '';
    openSheet({
      kicker: 'Прошлая тренировка',
      title: 'Добавить тренировку',
      body: `
        <p class="sheet-lead">Укажите время и длительность, затем выберите шаблон. Подходы и упражнения можно будет изменить.</p>
        <button class="calendar-back" type="button" data-action="calendar-back">${icon('chevronLeft')} Выбрать другой день</button>
        <div class="past-date-banner">${icon('calendar')}<span>${formatFullWeekdayDate(dateTime)}</span></div>
        <div class="past-form-grid">
          <label class="field-label">Время начала
            <input class="input" id="past-time" type="time" value="18:00" required>
          </label>
          <label class="field-label">Длительность, мин
            <input class="input" id="past-duration" type="number" inputmode="numeric" min="1" max="600" step="1" value="60" required>
          </label>
        </div>
        <button class="btn btn-primary btn-block past-start-blank" type="button" data-action="past-start-blank">${icon('plus')} Пустая тренировка</button>
        ${customTemplates}
        <h3 class="sheet-section-title">Программы</h3>
        <div class="start-list">${BUILTIN_TEMPLATES.map((template) => startOption(template, 'past-start-template')).join('')}</div>
        <p class="sheet-note">Тренировка сохранится за выбранную дату и попадёт в календарь, историю, объём и личные рекорды.</p>
      `
    });
  }

  function openPastDetailsForm() {
    if (!draft || !draft.backdated) return;
    openSheet({
      kicker: 'Прошлая тренировка',
      title: 'Дата и время',
      body: `
        <p class="sheet-lead">Измените дату, время начала или длительность. Тренировка останется в календаре и статистике.</p>
        <form class="form-stack" data-form="past-details" novalidate>
          <label class="field-label">Дата
            <input class="input" type="date" name="date" value="${dateKey(draft.startedAt)}" max="${pastDateMaxKey()}" required>
          </label>
          <div class="past-form-grid">
            <label class="field-label">Время начала
              <input class="input" type="time" name="time" value="${formatTime(draft.startedAt)}" required>
            </label>
            <label class="field-label">Длительность, мин
              <input class="input" type="number" inputmode="numeric" name="duration" min="1" max="600" step="1" value="${clampInt(draft.durationMin, MIN_PAST_DURATION_MIN, MAX_PAST_DURATION_MIN, 60)}" required>
            </label>
          </div>
          <div class="sheet-actions">
            <button class="btn btn-primary btn-block" type="submit">${icon('check')} Сохранить изменения</button>
            <button class="btn btn-secondary btn-block" type="button" data-action="open-workout-menu">Назад</button>
          </div>
        </form>
      `
    });
  }

  function openPrsSheet() {
    const prs = computePRs().sort((a, b) => b.weight - a.weight || b.reps - a.reps);
    openSheet({
      kicker: 'Прогресс',
      title: 'Личные рекорды',
      body: `
        <p class="sheet-lead">Лучший вес в каждом упражнении. Рекорды обновляются автоматически после завершения тренировки.</p>
        ${prs.length
          ? `<div class="record-list">${prs.map(renderRecordRow).join('')}</div>`
          : `<div class="card-empty"><span class="card-empty-icon">${icon('trophy')}</span><p>Пока нет рекордов с весом. Добавьте вес к подходам — и они появятся здесь.</p></div>`}
      `
    });
  }

  function openWeightHistory() {
    const entries = [...state.weights].reverse();
    openSheet({
      kicker: 'Прогресс',
      title: 'Вес тела',
      body: `
        ${entries.length
          ? `<div class="weight-history">
              ${entries.map((entry) => `
                <div class="weight-history-row">
                  <div>
                    <strong>${fmtNumber(entry.kg)} кг</strong>
                    <span>${formatDateKeyLong(entry.date)}</span>
                  </div>
                  <button class="icon-btn ghost sm" type="button" data-action="delete-weight" data-id="${esc(entry.id)}" aria-label="Удалить запись за ${formatDateKeyLong(entry.date)}">${icon('trash')}</button>
                </div>
              `).join('')}
            </div>
            <p class="sheet-note">Новый вес за сегодня можно записать на вкладке «Прогресс». Запись за текущий день заменит предыдущую.</p>`
          : `<div class="card-empty"><span class="card-empty-icon">${icon('chart')}</span><p>Записей пока нет. Добавьте первый вес на вкладке «Прогресс».</p></div>`}
      `
    });
  }

  function openInstallHelp() {
    openSheet({
      kicker: 'Установка',
      title: 'Как установить «Форму»',
      body: `
        <p class="sheet-lead">Приложение устанавливается из Chrome на Android и затем открывается с главного экрана как обычное приложение.</p>
        <ol class="install-steps">
          <li><span>1</span><div><strong>Откройте меню браузера</strong><p>Нажмите на значок ⋮ в правом верхнем углу Chrome.</p></div></li>
          <li><span>2</span><div><strong>Выберите «Установить приложение»</strong><p>В некоторых версиях пункт называется «Добавить на главный экран».</p></div></li>
          <li><span>3</span><div><strong>Подтвердите установку</strong><p>«Форма» появится среди приложений и на главном экране.</p></div></li>
        </ol>
        <p class="sheet-note">Для установки страница должна быть открыта по HTTPS. Приложение работает офлайн после первого открытия.</p>
      `
    });
  }

  function openImportConfirm(payload) {
    ui.pendingImport = payload;
    const preview = normalizeState(payload);
    openSheet({
      kicker: 'Резервная копия',
      title: 'Импортировать данные?',
      body: `
        <p class="sheet-lead">Текущие данные будут заменены данными из файла.${draft ? ' Активная тренировка будет отменена.' : ''} Это действие нельзя отменить.</p>
        <div class="import-preview">
          <div><strong>${preview.workouts.length}</strong><span>тренировок</span></div>
          <div><strong>${preview.templates.length}</strong><span>шаблонов</span></div>
          <div><strong>${preview.weights.length}</strong><span>замеров веса</span></div>
          <div><strong>${preview.customExercises.length}</strong><span>своих упражнений</span></div>
        </div>
        <div class="sheet-actions">
          <button class="btn btn-primary btn-block" type="button" data-action="import-confirm">${icon('upload')} Импортировать</button>
          <button class="btn btn-secondary btn-block" type="button" data-action="close-sheet">Отмена</button>
        </div>
      `
    });
  }

  function openResetConfirm() {
    openSheet({
      kicker: 'Настройки',
      title: 'Сбросить все данные?',
      body: `
        <p class="sheet-lead">Будут удалены все тренировки, личные рекорды, шаблоны, замеры веса и настройки.${draft ? ' Активная тренировка будет отменена.' : ''} Это действие нельзя отменить.</p>
        <div class="sheet-actions">
          <button class="btn btn-primary btn-block" type="button" data-action="close-sheet">Оставить как есть</button>
          <button class="btn btn-ghost btn-danger-text btn-block" type="button" data-action="reset-confirm">${icon('trash')} Сбросить всё</button>
        </div>
      `
    });
  }

  // ---------------------------------------------------------------------------
  // Rendering orchestration and timer
  // ---------------------------------------------------------------------------

  function renderView({ scroll = 'preserve' } = {}) {
    applyTheme();
    if (ui.screen === 'workout' && !draft) ui.screen = 'tabs';
    const previousScroll = window.scrollY;
    const root = $('#app');
    document.body.dataset.view = ui.screen === 'workout' && draft ? 'workout' : 'tabs';
    root.innerHTML = ui.screen === 'workout' && draft ? workoutView() : tabsView();
    if (scroll === 'top') window.scrollTo(0, 0);
    else if (previousScroll > 0) window.scrollTo(0, previousScroll);
    updateTimerDom();
  }

  function findSetRow(exerciseId, setId) {
    return $$('[data-set-row]').find((row) => row.dataset.exId === exerciseId && row.dataset.setId === setId) || null;
  }

  function updateTimerDom() {
    if (!draft || draft.backdated) return;
    const now = Date.now();
    if (ui.screen === 'workout' && draft) {
      const timer = $('#workout-timer');
      if (timer) timer.textContent = formatClock((now - draft.startedAt) / 1000);
    } else if (draft) {
      const bannerTimer = $('#banner-timer');
      if (bannerTimer) bannerTimer.textContent = formatClock((now - draft.startedAt) / 1000);
    }
    if (ui.screen === 'workout' && draft && draft.restTimer) updateRestDom(now);
  }

  function updateRestDom(now) {
    if (!draft || !draft.restTimer) return;
    const time = $('#rest-time');
    if (!time) return;
    const remainingMs = Math.max(0, draft.restTimer.endsAt - now);
    time.textContent = formatClock(Math.ceil(remainingMs / 1000));
    const fill = $('#rest-fill');
    if (fill) fill.style.width = `${clamp((remainingMs / (draft.restTimer.duration * 1000)) * 100, 0, 100)}%`;
  }

  function finishRest(notify = true) {
    if (!draft || !draft.restTimer) return;
    draft.restTimer = null;
    persistDraft();
    const bar = $('#rest-bar');
    if (bar) bar.remove();
    if (notify && ui.screen === 'workout') {
      notifyRestDone();
      toast('Отдых закончен — можно продолжать');
    }
  }

  function tick() {
    if (!draft) return;
    const now = Date.now();
    if (draft.restTimer) {
      if (now >= draft.restTimer.endsAt) finishRest(true);
      else updateTimerDom();
    } else {
      updateTimerDom();
    }
  }

  function scrollToExercise(exerciseInstanceId) {
    requestAnimationFrame(() => {
      const element = document.getElementById(`ex-${exerciseInstanceId}`);
      if (element) element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // ---------------------------------------------------------------------------
  // Workout actions
  // ---------------------------------------------------------------------------

  function startBlankWorkout() {
    if (draft) {
      closeSheet();
      ui.screen = 'workout';
      renderView({ scroll: 'top' });
      return;
    }
    draft = {
      id: uid('w'),
      name: 'Тренировка',
      startedAt: Date.now(),
      exercises: [],
      restTimer: null,
      backdated: false,
      durationMin: null,
      editingWorkoutId: null
    };
    persistDraft();
    closeSheet();
    ui.screen = 'workout';
    renderView({ scroll: 'top' });
  }

  function startTemplateWorkout(templateId) {
    if (draft) {
      closeSheet();
      ui.screen = 'workout';
      renderView({ scroll: 'top' });
      return;
    }
    const template = findTemplate(templateId);
    if (!template) {
      toast('Шаблон не найден');
      return;
    }
    const startedAt = Date.now();
    const exercises = template.exercises
      .map((item) => {
        const exercise = findExercise(item.exerciseId);
        if (!exercise) return null;
        return makeDraftExercise(exercise, clampInt(item.sets, 1, 12, 3), clampInt(item.reps, 1, 200, 10), startedAt);
      })
      .filter(Boolean);
    if (!exercises.length) {
      toast('В шаблоне нет доступных упражнений');
      return;
    }
    draft = {
      id: uid('w'),
      name: template.name,
      startedAt,
      exercises,
      restTimer: null,
      backdated: false,
      durationMin: null,
      editingWorkoutId: null
    };
    persistDraft();
    closeSheet();
    ui.screen = 'workout';
    renderView({ scroll: 'top' });
  }

  function startPastWorkout(templateId) {
    if (draft) {
      closeSheet();
      ui.screen = 'workout';
      renderView({ scroll: 'top' });
      return;
    }
    const dateValue = ui.calendar.selectedDate;
    if (!isValidDateKey(dateValue) || dateValue >= todayKey()) {
      toast('Выберите прошедшую дату в календаре');
      return;
    }
    const timeInput = $('#past-time');
    const durationInput = $('#past-duration');
    const timeValue = timeInput ? timeInput.value : '';
    if (!isValidTimeString(timeValue)) {
      toast('Укажите время начала тренировки');
      if (timeInput) timeInput.focus();
      return;
    }
    const durationValue = Number(durationInput ? durationInput.value : NaN);
    if (!Number.isFinite(durationValue) || durationValue < MIN_PAST_DURATION_MIN || durationValue > MAX_PAST_DURATION_MIN) {
      toast('Укажите длительность от 1 до 600 минут');
      if (durationInput) durationInput.focus();
      return;
    }
    const durationMin = Math.round(durationValue);
    const startedAt = dateTimeFromKey(dateValue, timeValue);
    const template = templateId ? findTemplate(templateId) : null;
    if (templateId && !template) {
      toast('Шаблон не найден');
      return;
    }
    const exercises = template
      ? template.exercises
        .map((item) => {
          const exercise = findExercise(item.exerciseId);
          if (!exercise) return null;
          return makeDraftExercise(exercise, clampInt(item.sets, 1, 12, 3), clampInt(item.reps, 1, 200, 10), startedAt);
        })
        .filter(Boolean)
      : [];
    if (template && !exercises.length) {
      toast('В шаблоне нет доступных упражнений');
      return;
    }
    draft = {
      id: uid('w'),
      name: template ? template.name : 'Тренировка',
      startedAt,
      exercises,
      restTimer: null,
      backdated: true,
      durationMin,
      editingWorkoutId: null
    };
    persistDraft();
    closeSheet();
    ui.screen = 'workout';
    ui.tab = 'history';
    renderView({ scroll: 'top' });
  }

  function startEditWorkout(workoutId) {
    const workout = state.workouts.find((item) => item.id === workoutId);
    if (!workout) {
      toast('Тренировка не найдена');
      return;
    }
    if (!isEditablePastWorkout(workout)) {
      toast('Редактировать можно только прошедшие тренировки');
      return;
    }
    if (draft) {
      if (draft.editingWorkoutId === workoutId) {
        closeSheet();
        ui.screen = 'workout';
        ui.tab = 'history';
        renderView({ scroll: 'top' });
        return;
      }
      toast(draft.editingWorkoutId
        ? 'Сначала сохраните или отмените редактирование текущей тренировки'
        : 'Сначала завершите или отмените активную тренировку');
      return;
    }
    const exercises = workout.exercises.map((exercise) => ({
      id: exercise.id || uid('ex'),
      exerciseId: exercise.exerciseId,
      name: exercise.name,
      muscle: exercise.muscle,
      sets: exercise.sets.map((set) => ({
        id: set.id || uid('set'),
        weight: set.weight,
        reps: set.reps,
        done: true,
        touched: false
      }))
    }));
    draft = {
      id: workout.id,
      name: workout.name,
      startedAt: workout.startedAt,
      exercises,
      restTimer: null,
      backdated: true,
      durationMin: clampInt(Math.round(workout.durationSec / 60), MIN_PAST_DURATION_MIN, MAX_PAST_DURATION_MIN, 60),
      editingWorkoutId: workout.id
    };
    persistDraft();
    closeSheet();
    ui.screen = 'workout';
    ui.tab = 'history';
    renderView({ scroll: 'top' });
  }

  function deleteTemplate(templateId) {
    const template = state.templates.find((item) => item.id === templateId);
    if (!template) return;
    state.templates = state.templates.filter((item) => item.id !== templateId);
    saveState();
    openStartSheet();
    toast(`Шаблон «${template.name}» удалён`);
  }

  function removeDraftExercise(exerciseInstanceId) {
    if (!draft) return;
    draft.exercises = draft.exercises.filter((exercise) => exercise.id !== exerciseInstanceId);
    persistDraft();
  }

  function handleToggleSet(exerciseInstanceId, setId) {
    const set = findDraftSet(exerciseInstanceId, setId);
    if (!set) return;
    if (!set.done) {
      if (cleanReps(set.reps) <= 0) {
        toast('Укажите количество повторений');
        const row = findSetRow(exerciseInstanceId, setId);
        const repsInput = row ? $('input[data-input="set-reps"]', row) : null;
        if (repsInput) repsInput.focus();
        return;
      }
      set.done = true;
      if (!draft.backdated) {
        const restSeconds = normalizeRest(state.settings.restSeconds);
        draft.restTimer = { endsAt: Date.now() + restSeconds * 1000, duration: restSeconds };
      }
      persistDraft();
      renderView({ scroll: 'preserve' });
    } else {
      set.done = false;
      persistDraft();
      renderView({ scroll: 'preserve' });
    }
  }

  function handleAddSet(exerciseInstanceId) {
    if (!draft) return;
    const exercise = findDraftExercise(exerciseInstanceId);
    if (!exercise) return;
    const last = exercise.sets[exercise.sets.length - 1];
    exercise.sets.push({
      id: uid('set'),
      weight: last ? last.weight : 0,
      reps: last && last.reps > 0 ? last.reps : 10,
      done: false,
      touched: false
    });
    persistDraft();
    renderView({ scroll: 'preserve' });
  }

  function handleRemoveSet(exerciseInstanceId, setId) {
    if (!draft) return;
    const exercise = findDraftExercise(exerciseInstanceId);
    if (!exercise) return;
    exercise.sets = exercise.sets.filter((set) => set.id !== setId);
    persistDraft();
    renderView({ scroll: 'preserve' });
  }

  function handleRemoveExercise(exerciseInstanceId) {
    if (!draft) return;
    const exercise = findDraftExercise(exerciseInstanceId);
    if (!exercise) return;
    const hasData = exercise.sets.some((set) => set.done || set.touched);
    if (!hasData) {
      removeDraftExercise(exerciseInstanceId);
      renderView({ scroll: 'preserve' });
      toast('Упражнение удалено');
      return;
    }
    openSheet({
      kicker: 'Упражнение',
      title: 'Удалить упражнение?',
      body: `
        <p class="sheet-lead">«${esc(exercise.name)}» и все его подходы будут удалены из тренировки.</p>
        <div class="sheet-actions">
          <button class="btn btn-primary btn-block" type="button" data-action="close-sheet">Оставить</button>
          <button class="btn btn-ghost btn-danger-text btn-block" type="button" data-action="confirm-remove-exercise" data-ex-id="${esc(exercise.id)}">${icon('trash')} Удалить упражнение</button>
        </div>
      `
    });
  }

  function addExerciseFromPicker(exerciseId) {
    if (!draft) return;
    const exercise = findExercise(exerciseId);
    if (!exercise) {
      toast('Упражнение не найдено');
      return;
    }
    if (draft.exercises.some((item) => item.exerciseId === exerciseId)) {
      toast('Это упражнение уже есть в тренировке');
      return;
    }
    const instance = makeDraftExercise(exercise, 0, 10, draft.startedAt);
    draft.exercises.push(instance);
    persistDraft();
    closeSheet();
    renderView({ scroll: 'preserve' });
    toast(`Добавлено: ${exercise.name}`);
    scrollToExercise(instance.id);
  }

  function saveWorkout(includePending) {
    if (!draft) return;
    const wasBackdated = Boolean(draft.backdated);
    const editingWorkoutId = draft.editingWorkoutId || null;
    const isEditing = Boolean(editingWorkoutId);
    const oldPrMap = isEditing ? null : buildPrMap(state.workouts);
    const workout = buildWorkoutFromDraft(includePending);
    if (!workout) {
      toast('Нет подходов для сохранения');
      return;
    }
    const newPrs = isEditing ? [] : findNewPrs(workout, oldPrMap);
    let savedAsEdit = false;
    if (isEditing) {
      workout.id = editingWorkoutId;
      const index = state.workouts.findIndex((item) => item.id === editingWorkoutId);
      if (index >= 0) {
        state.workouts.splice(index, 1, workout);
        savedAsEdit = true;
      } else {
        state.workouts.push(workout);
      }
    } else {
      state.workouts.push(workout);
    }
    draft = null;
    persistDraft();
    saveState();
    ui.screen = 'tabs';
    ui.tab = wasBackdated || isEditing ? 'history' : 'home';
    renderView({ scroll: 'top' });
    openFinishSummary(workout, newPrs, { backdated: wasBackdated, edited: savedAsEdit });
  }

  function discardWorkout() {
    if (!draft) return;
    const wasEditing = Boolean(draft.editingWorkoutId);
    const wasBackdated = Boolean(draft.backdated);
    draft = null;
    persistDraft();
    closeSheet();
    ui.screen = 'tabs';
    ui.tab = wasBackdated || wasEditing ? 'history' : 'home';
    renderView({ scroll: 'top' });
    toast(wasEditing ? 'Редактирование отменено' : wasBackdated ? 'Добавление тренировки отменено' : 'Тренировка отменена');
  }

  // ---------------------------------------------------------------------------
  // Settings / data actions
  // ---------------------------------------------------------------------------

  function setTheme(theme) {
    if (!['system', 'light', 'dark'].includes(theme)) return;
    state.settings.theme = theme;
    saveState();
    renderView({ scroll: 'preserve' });
  }

  function changeSetting(key, delta, min, max) {
    const current = Number(state.settings[key]) || 0;
    state.settings[key] = clamp(current + delta, min, max);
    saveState();
    renderView({ scroll: 'preserve' });
  }

  function toggleSetting(key) {
    state.settings[key] = !state.settings[key];
    saveState();
    renderView({ scroll: 'preserve' });
  }

  function exportData() {
    const payload = {
      app: 'forma',
      schema: 1,
      exportedAt: new Date().toISOString(),
      data: {
        settings: state.settings,
        workouts: state.workouts,
        templates: state.templates,
        customExercises: state.customExercises,
        weights: state.weights
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `forma-backup-${todayKey()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Резервная копия сохранена');
  }

  function readImportFile(file) {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast('Файл слишком большой');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try {
        parsed = JSON.parse(String(reader.result || ''));
      } catch (error) {
        toast('Не удалось прочитать файл: это не JSON');
        return;
      }
      const payload = parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object'
        ? parsed.data
        : parsed;
      if (!payload || typeof payload !== 'object' || !Array.isArray(payload.workouts)) {
        toast('Файл не похож на резервную копию «Формы»');
        return;
      }
      openImportConfirm(payload);
    };
    reader.onerror = () => toast('Не удалось прочитать файл');
    reader.readAsText(file);
  }

  function confirmImport() {
    if (!ui.pendingImport) return;
    state = normalizeState(ui.pendingImport);
    ui.pendingImport = null;
    if (draft) {
      draft = null;
      persistDraft();
    }
    saveState();
    ui.screen = 'tabs';
    ui.tab = 'home';
    closeSheet();
    renderView({ scroll: 'top' });
    toast('Данные импортированы');
  }

  function confirmReset() {
    state = defaultState();
    draft = null;
    ui.pendingImport = null;
    saveState();
    persistDraft();
    ui.screen = 'tabs';
    ui.tab = 'home';
    closeSheet();
    renderView({ scroll: 'top' });
    toast('Все данные удалены');
  }

  function deleteWorkout(workoutId) {
    if (draft && draft.editingWorkoutId === workoutId) {
      draft = null;
      persistDraft();
    }
    state.workouts = state.workouts.filter((workout) => workout.id !== workoutId);
    saveState();
    closeSheet();
    renderView({ scroll: 'preserve' });
    toast('Тренировка удалена');
  }

  function deleteWeight(weightId) {
    state.weights = state.weights.filter((entry) => entry.id !== weightId);
    saveState();
    renderView({ scroll: 'preserve' });
    openWeightHistory();
    toast('Запись удалена');
  }

  async function handleInstall() {
    if (isStandalone()) {
      toast('Приложение уже установлено');
      return;
    }
    if (ui.deferredPrompt) {
      const promptEvent = ui.deferredPrompt;
      ui.deferredPrompt = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') toast('Приложение устанавливается');
        else toast('Установку можно запустить позже');
      } catch (error) {
        openInstallHelp();
      }
      return;
    }
    openInstallHelp();
  }

  // ---------------------------------------------------------------------------
  // Form handlers
  // ---------------------------------------------------------------------------

  function submitWeightForm(form) {
    const input = form.elements.weight;
    const raw = String(input.value || '').trim().replace(',', '.');
    const kg = Number(raw);
    if (!raw || !Number.isFinite(kg) || kg < 20 || kg > 500) {
      toast('Введите вес от 20 до 500 кг');
      if (input) input.focus();
      return;
    }
    const date = todayKey();
    const rounded = Math.round(kg * 10) / 10;
    const existing = state.weights.find((entry) => entry.date === date);
    if (existing) existing.kg = rounded;
    else state.weights.push({ id: uid('wt'), kg: rounded, date });
    state.weights.sort((a, b) => a.date.localeCompare(b.date));
    saveState();
    renderView({ scroll: 'preserve' });
    toast(existing ? 'Вес за сегодня обновлён' : 'Вес записан');
  }

  function exerciseImagePlaceholderHtml() {
    return `<div class="custom-image-placeholder">${icon('camera')}<span>Добавьте фото упражнения</span></div>`;
  }

  function setExerciseFormPreview(form, dataUrl) {
    const preview = $('#custom-image-preview', form);
    const removeButton = $('[data-action="remove-exercise-image"]', form);
    if (preview) {
      preview.innerHTML = dataUrl
        ? `<img src="${esc(dataUrl)}" alt="Изображение упражнения">`
        : exerciseImagePlaceholderHtml();
      preview.classList.remove('is-loading');
    }
    if (removeButton) removeButton.hidden = !dataUrl;
  }

  function clearExerciseFormImage(form) {
    if (!form) return;
    if (form.elements.image) form.elements.image.value = '';
    setExerciseFormPreview(form, '');
  }

  function readExerciseImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('decode'));
      reader.readAsDataURL(file);
    });
  }

  function loadExerciseImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('decode'));
      image.src = source;
    });
  }

  async function prepareExerciseImage(file) {
    if (!file) throw new Error('decode');
    if (file.type && !file.type.startsWith('image/')) throw new Error('type');
    if (file.size > 12 * 1024 * 1024) throw new Error('size');
    const source = await readExerciseImageFile(file);
    const image = await loadExerciseImage(source);
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('decode');

    const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
    const targetWidth = Math.max(1, Math.round(image.naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('decode');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.fillStyle = '#1c241d';
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.drawImage(image, 0, 0, targetWidth, targetHeight);

    const encode = (sourceCanvas, quality) => {
      let data = sourceCanvas.toDataURL('image/webp', quality);
      if (!data.startsWith('data:image/webp')) data = sourceCanvas.toDataURL('image/jpeg', quality);
      return data;
    };

    let quality = 0.82;
    let dataUrl = encode(canvas, quality);
    while (dataUrl.length > 120000 && quality > 0.5) {
      quality -= 0.08;
      dataUrl = encode(canvas, quality);
    }
    if (dataUrl.length > MAX_EXERCISE_IMAGE_LENGTH) {
      const smallScale = Math.min(1, 480 / Math.max(targetWidth, targetHeight));
      const smallWidth = Math.max(1, Math.round(targetWidth * smallScale));
      const smallHeight = Math.max(1, Math.round(targetHeight * smallScale));
      const small = document.createElement('canvas');
      small.width = smallWidth;
      small.height = smallHeight;
      const smallContext = small.getContext('2d');
      if (!smallContext) throw new Error('decode');
      smallContext.imageSmoothingEnabled = true;
      smallContext.imageSmoothingQuality = 'high';
      smallContext.fillStyle = '#1c241d';
      smallContext.fillRect(0, 0, smallWidth, smallHeight);
      smallContext.drawImage(canvas, 0, 0, smallWidth, smallHeight);
      dataUrl = encode(small, 0.72);
    }
    const normalized = normalizeExerciseImage(dataUrl);
    if (!normalized) throw new Error('large');
    return normalized;
  }

  async function handleCustomExerciseImageFile(input) {
    const form = input.closest('form[data-form="custom-exercise"]');
    if (!form) return;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    if (form.dataset.imageBusy === '1') {
      toast('Подождите, изображение ещё обрабатывается');
      return;
    }
    const preview = $('#custom-image-preview', form);
    form.dataset.imageBusy = '1';
    if (preview) preview.classList.add('is-loading');
    try {
      const dataUrl = await prepareExerciseImage(file);
      if (!form.isConnected) return;
      form.elements.image.value = dataUrl;
      setExerciseFormPreview(form, dataUrl);
    } catch (error) {
      const messages = {
        type: 'Можно загрузить только изображение',
        size: 'Файл слишком большой — выберите изображение до 12 МБ',
        large: 'Не удалось уменьшить изображение. Попробуйте другое фото',
        decode: 'Не удалось открыть изображение. Попробуйте JPG, PNG или WebP'
      };
      toast(messages[error.message] || 'Не удалось обработать изображение');
    } finally {
      delete form.dataset.imageBusy;
      if (preview) preview.classList.remove('is-loading');
    }
  }

  function submitCustomExercise(form) {
    if (form.dataset.imageBusy === '1') {
      toast('Подождите, изображение ещё обрабатывается');
      return;
    }
    const existingId = form.dataset.exerciseId || '';
    const editing = existingId
      ? state.customExercises.find((exercise) => exercise.id === existingId) || null
      : null;
    const name = String(form.elements.name.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (name.length < 2) {
      toast('Введите название упражнения');
      form.elements.name.focus();
      return;
    }
    if (allExercises().some((exercise) => exercise.id !== existingId && exercise.name.toLowerCase() === name.toLowerCase())) {
      toast('Такое упражнение уже есть в справочнике');
      form.elements.name.focus();
      return;
    }
    const muscle = MUSCLE_ORDER.includes(form.elements.muscle.value) ? form.elements.muscle.value : 'chest';
    const equipment = String(form.elements.equipment.value || '').trim().replace(/\s+/g, ' ').slice(0, 30) || 'Другое';
    const rawImage = String(form.elements.image.value || '');
    const image = normalizeExerciseImage(rawImage);
    if (rawImage && !image) {
      toast('Не удалось сохранить изображение. Выберите другое фото');
      return;
    }

    if (editing) {
      const previous = { ...editing };
      const historyChanges = [];
      let draftExercise = null;
      let previousDraftExercise = null;
      editing.name = name;
      editing.muscle = muscle;
      editing.equipment = equipment;
      editing.image = image;
      editing.custom = true;
      state.workouts.forEach((workout) => {
        workout.exercises.forEach((exercise) => {
          if (exercise.exerciseId !== editing.id) return;
          historyChanges.push({ exercise, name: exercise.name, muscle: exercise.muscle });
          exercise.name = name;
          exercise.muscle = muscle;
        });
      });
      if (draft) {
        draftExercise = draft.exercises.find((exercise) => exercise.exerciseId === editing.id) || null;
        if (draftExercise) {
          previousDraftExercise = { name: draftExercise.name, muscle: draftExercise.muscle };
          draftExercise.name = name;
          draftExercise.muscle = muscle;
        }
      }
      if (!saveState()) {
        Object.assign(editing, previous);
        historyChanges.forEach((change) => {
          change.exercise.name = change.name;
          change.exercise.muscle = change.muscle;
        });
        if (draftExercise && previousDraftExercise) Object.assign(draftExercise, previousDraftExercise);
        toast('Недостаточно места для сохранения. Удалите лишние фото или сделайте резервную копию.');
        return;
      }
      if (draft) persistDraft();
      closeSheet();
      renderView({ scroll: 'preserve' });
      toast('Упражнение обновлено');
      return;
    }

    const custom = {
      id: uid('ex'),
      name,
      muscle,
      equipment,
      image,
      custom: true
    };
    state.customExercises.push({ ...custom });
    if (!saveState()) {
      state.customExercises.pop();
      toast('Недостаточно места для сохранения. Удалите лишние фото или сделайте резервную копию.');
      return;
    }

    if (!draft) {
      closeSheet();
      renderView({ scroll: 'preserve' });
      toast('Упражнение добавлено в справочник');
      return;
    }
    const instance = makeDraftExercise(custom, 3, 10, draft.startedAt);
    draft.exercises.push(instance);
    persistDraft();
    closeSheet();
    renderView({ scroll: 'preserve' });
    toast('Упражнение добавлено');
    scrollToExercise(instance.id);
  }

  function submitSaveTemplate(form) {
    if (!draft) return;
    const name = String(form.elements.name.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (name.length < 2) {
      toast('Введите название шаблона');
      form.elements.name.focus();
      return;
    }
    if (!draft.exercises.length) {
      toast('Сначала добавьте хотя бы одно упражнение');
      return;
    }
    const exercises = draft.exercises.map((exercise) => ({
      exerciseId: exercise.exerciseId,
      sets: Math.max(1, exercise.sets.length),
      reps: dominantReps(exercise.sets)
    }));
    state.templates.push({
      id: uid('tpl'),
      name,
      icon: 'dumbbell',
      custom: true,
      minutes: null,
      exercises
    });
    saveState();
    closeSheet();
    toast('Шаблон сохранён');
  }

  function submitPastDetailsForm(form) {
    if (!draft || !draft.backdated) return;
    const dateValue = String(form.elements.date.value || '');
    const timeValue = String(form.elements.time.value || '');
    const durationValue = Number(form.elements.duration.value);
    if (!isValidDateKey(dateValue) || dateValue >= todayKey()) {
      toast('Выберите прошедшую дату');
      form.elements.date.focus();
      return;
    }
    if (!isValidTimeString(timeValue)) {
      toast('Укажите время начала тренировки');
      form.elements.time.focus();
      return;
    }
    if (!Number.isFinite(durationValue) || durationValue < MIN_PAST_DURATION_MIN || durationValue > MAX_PAST_DURATION_MIN) {
      toast('Укажите длительность от 1 до 600 минут');
      form.elements.duration.focus();
      return;
    }
    draft.startedAt = dateTimeFromKey(dateValue, timeValue);
    draft.durationMin = Math.round(durationValue);
    persistDraft();
    closeSheet();
    renderView({ scroll: 'preserve' });
    toast('Дата и время изменены');
  }

  // ---------------------------------------------------------------------------
  // Event delegation
  // ---------------------------------------------------------------------------

  const ACTIONS = {
    'close-sheet': () => closeSheet(),
    'tab': (target) => {
      const tab = target.dataset.tab;
      if (!['home', 'history', 'progress', 'settings'].includes(tab)) return;
      closeSheet();
      ui.tab = tab;
      ui.screen = 'tabs';
      renderView({ scroll: 'top' });
    },
    'toggle-theme': () => setTheme(resolvedTheme() === 'dark' ? 'light' : 'dark'),
    'set-theme': (target) => setTheme(target.dataset.theme),
    'open-start': () => openStartSheet(),
    'start-blank': () => startBlankWorkout(),
    'start-template': (target) => startTemplateWorkout(target.dataset.templateId),
    'delete-template': (target) => deleteTemplate(target.dataset.id),
    'open-calendar': () => openCalendarSheet(true),
    'calendar-prev': () => changeCalendarMonth(-1),
    'calendar-next': () => changeCalendarMonth(1),
    'calendar-today': () => {
      ui.calendar.month = monthStart(new Date());
      ui.calendar.selectedDate = todayKey();
      openCalendarSheet(false);
    },
    'calendar-day': (target) => {
      const date = target.dataset.date;
      if (!isValidDateKey(date) || date > todayKey()) return;
      ui.calendar.selectedDate = date;
      openCalendarSheet(false);
    },
    'calendar-add': (target) => openCalendarAddSheet(target.dataset.date || ui.calendar.selectedDate),
    'calendar-back': () => openCalendarSheet(false),
    'past-start-blank': () => startPastWorkout(null),
    'past-start-template': (target) => startPastWorkout(target.dataset.templateId),
    'edit-past-details': () => openPastDetailsForm(),
    'resume-workout': () => {
      if (!draft) return;
      closeSheet();
      ui.screen = 'workout';
      renderView({ scroll: 'top' });
    },
    'minimize-workout': () => {
      if (!draft) return;
      closeSheet();
      ui.screen = 'tabs';
      renderView({ scroll: 'top' });
    },
    'open-exercise-picker': () => openExercisePicker('add'),
    'open-catalog': () => openExercisePicker('catalog'),
    'picker-muscle': (target) => {
      ui.picker.muscle = target.dataset.muscle || 'all';
      const chips = $('#picker-chips');
      if (chips) chips.innerHTML = pickerChipsHtml();
      const list = $('#picker-list');
      if (list) list.innerHTML = pickerListHtml();
    },
    'add-exercise': (target) => addExerciseFromPicker(target.dataset.id),
    'open-custom-exercise': () => openCustomExerciseForm(),
    'edit-custom-exercise': (target) => openCustomExerciseForm(target.dataset.id),
    'open-exercise-image': (target) => openExerciseImageSheet(target.dataset.exerciseId),
    'remove-exercise-image': (target) => {
      const form = target.closest('form');
      if (form) clearExerciseFormImage(form);
    },
    'open-workout': (target) => openWorkoutDetail(target.dataset.id),
    'edit-workout': (target) => startEditWorkout(target.dataset.id),
    'export-pdf-all': () => printWorkoutReport(sortedWorkouts()),
    'export-pdf-workout': (target) => {
      const workout = state.workouts.find((item) => item.id === target.dataset.id);
      if (!workout) {
        toast('Тренировка не найдена');
        return;
      }
      printWorkoutReport([workout]);
    },
    'open-workout-menu': () => openWorkoutMenu(),
    'save-template': () => openSaveTemplateForm(),
    'discard-workout': () => openDiscardConfirm(),
    'discard-confirm': () => discardWorkout(),
    'add-set': (target) => handleAddSet(target.dataset.exId),
    'remove-set': (target) => handleRemoveSet(target.dataset.exId, target.dataset.setId),
    'toggle-set': (target) => handleToggleSet(target.dataset.exId, target.dataset.setId),
    'remove-exercise': (target) => handleRemoveExercise(target.dataset.exId),
    'confirm-remove-exercise': (target) => {
      removeDraftExercise(target.dataset.exId);
      closeSheet();
      renderView({ scroll: 'preserve' });
      toast('Упражнение удалено');
    },
    'finish-workout': () => openFinishFlow(),
    'finish-confirm': () => saveWorkout(false),
    'finish-save-all': () => saveWorkout(true),
    'finish-to-history': () => {
      closeSheet();
      ui.screen = 'tabs';
      ui.tab = 'history';
      renderView({ scroll: 'top' });
    },
    'goal-dec': () => changeSetting('weeklyGoal', -1, 1, 7),
    'goal-inc': () => changeSetting('weeklyGoal', 1, 1, 7),
    'rest-dec': () => changeSetting('restSeconds', -15, 30, 300),
    'rest-inc': () => changeSetting('restSeconds', 15, 30, 300),
    'toggle-sound': () => toggleSetting('sound'),
    'toggle-vibration': () => toggleSetting('vibration'),
    'install-app': () => handleInstall(),
    'export-data': () => exportData(),
    'import-trigger': () => {
      const input = $('#import-file');
      if (input) {
        input.value = '';
        input.click();
      }
    },
    'import-confirm': () => confirmImport(),
    'reset-data': () => openResetConfirm(),
    'reset-confirm': () => confirmReset(),
    'delete-workout': (target) => openDeleteWorkoutConfirm(target.dataset.id),
    'delete-workout-confirm': (target) => deleteWorkout(target.dataset.id),
    'delete-weight': (target) => deleteWeight(target.dataset.id),
    'open-prs': () => openPrsSheet(),
    'open-weight-history': () => openWeightHistory(),
    'rest-plus': () => {
      if (!draft || !draft.restTimer) return;
      draft.restTimer.endsAt += 15000;
      draft.restTimer.duration += 15;
      persistDraft();
      updateRestDom(Date.now());
    },
    'rest-skip': () => finishRest(false)
  };

  function handleClick(event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    const handler = ACTIONS[action];
    if (!handler) return;
    event.preventDefault();
    try {
      const result = handler(target, event);
      if (result && typeof result.catch === 'function') result.catch((error) => console.error(error));
    } catch (error) {
      console.error(error);
    }
  }

  function handleSubmit(event) {
    const form = event.target.closest('form[data-form]');
    if (!form) return;
    event.preventDefault();
    switch (form.dataset.form) {
      case 'weight':
        submitWeightForm(form);
        break;
      case 'custom-exercise':
        submitCustomExercise(form);
        break;
      case 'save-template':
        submitSaveTemplate(form);
        break;
      case 'past-details':
        submitPastDetailsForm(form);
        break;
      default:
        break;
    }
  }

  function handleInput(event) {
    const input = event.target.closest('[data-input]');
    if (!input) return;
    const type = input.dataset.input;
    if (type === 'picker-search') {
      ui.picker.query = input.value;
      const list = $('#picker-list');
      if (list) list.innerHTML = pickerListHtml();
      return;
    }
    if (type === 'workout-name') {
      if (!draft) return;
      draft.name = input.value.slice(0, 40);
      persistDraft();
      return;
    }
    if (type === 'set-weight' || type === 'set-reps') {
      const set = findDraftSet(input.dataset.exId, input.dataset.setId);
      if (!set) return;
      set.touched = true;
      if (type === 'set-weight') {
        set.weight = cleanWeight(input.value);
      } else {
        set.reps = cleanReps(input.value);
        if (set.reps <= 0) set.done = false;
      }
      persistDraft();
      const volume = $('#workout-volume');
      if (volume) volume.textContent = fmtVolume(getDraftStats().actualVolume);
    }
  }

  function handleChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.id === 'custom-exercise-image') {
      void handleCustomExerciseImageFile(target);
      return;
    }
    if (target.id === 'import-file') {
      const file = target.files && target.files[0];
      target.value = '';
      readImportFile(file);
      return;
    }
    if (target.matches('[data-input="workout-name"]') && draft) {
      if (!target.value.trim()) {
        draft.name = 'Тренировка';
        target.value = draft.name;
        persistDraft();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Launch / lifecycle
  // ---------------------------------------------------------------------------

  function readLaunchParams() {
    let action = null;
    let tab = null;
    try {
      const params = new URLSearchParams(window.location.search);
      action = params.get('action');
      const rawTab = params.get('tab');
      if (['home', 'history', 'progress', 'settings'].includes(rawTab)) tab = rawTab;
      if (params.has('action') || params.has('tab')) {
        params.delete('action');
        params.delete('tab');
        const query = params.toString();
        const cleaned = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
        window.history.replaceState(null, '', cleaned);
      }
    } catch (error) {
      // Query cleanup is best-effort.
    }
    return { action, tab };
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register('./sw.js').catch((error) => {
        console.warn('Не удалось зарегистрировать service worker', error);
      });
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  function init() {
    const launch = readLaunchParams();
    state = loadState();
    draft = loadDraft();
    if (launch.tab) ui.tab = launch.tab;
    if (draft && !launch.tab) ui.screen = 'workout';
    renderView({ scroll: 'top' });

    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('pointerdown', primeAudio, { passive: true });

    const dialog = $('#sheet');
    if (dialog) {
      dialog.addEventListener('close', () => {
        document.documentElement.classList.remove('sheet-open');
      });
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) closeSheet();
      });
    }

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      ui.deferredPrompt = event;
    });
    window.addEventListener('appinstalled', () => {
      ui.deferredPrompt = null;
      toast('Приложение установлено');
      if (ui.screen === 'tabs' && ui.tab === 'settings') renderView({ scroll: 'preserve' });
    });

    if (window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSchemeChange = () => {
        if (state.settings.theme !== 'system') return;
        applyTheme();
        renderView({ scroll: 'preserve' });
      };
      if (typeof media.addEventListener === 'function') media.addEventListener('change', handleSchemeChange);
      else if (typeof media.addListener === 'function') media.addListener(handleSchemeChange);
    }

    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) tick();
    });
    window.setInterval(tick, 500);

    registerServiceWorker();

    if (launch.action === 'start') {
      if (draft) {
        ui.screen = 'workout';
        renderView({ scroll: 'top' });
      } else {
        openStartSheet();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
