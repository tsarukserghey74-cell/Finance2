import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home, Plus, TrendingUp, Target, MoreHorizontal, Settings, ArrowUpRight, ArrowDownRight,
  Trash2, X, Check, ChevronRight, ChevronLeft, Sparkles, Wallet, Briefcase, AlertTriangle,
  Brain, PiggyBank, BookOpen, LineChart as LineIcon, CheckCircle2, Circle, Award, BarChart3,
  Download, Upload, Info, Edit2, Search, Eye, Calculator, NotebookPen, Flame, Calendar,
  ArrowRight, FileDown
} from 'lucide-react';

const STORAGE_KEY = 'finance_premium_v5';
const APP_VERSION = '5.0';

const INCOME_CATS = ['Зарплата (основная)','Зарплата (дополнительная)','Премии и бонусы','Фриланс/консалтинг','Трейдинг (итог)','Дивиденды','Купоны по облигациям','Проценты по вкладам','Криптовалюта','Аренда недвижимости','Продажа имущества','Возврат налогов','Кешбэк и бонусы','Подарки полученные','Возврат долга','Прочие доходы'];
const EXPENSE_CATS = ['Аренда жилья','Ипотека','Коммунальные услуги','Электричество','Газ/отопление','Вода','Интернет и ТВ','Ремонт и обслуживание дома','Мебель и бытовая техника','Товары для дома','Няня','Детский сад','Школа/обучение детей','Кружки и секции','Репетиторы','Детская одежда и обувь','Детские товары и игрушки','Продукты питания','Кафе и рестораны','Доставка еды','Кофе/напитки вне дома','Бензин','Автосервис и ТО','Страховка авто','Парковка и штрафы','Транспорт/такси','Жене (карманные)','Совместные расходы','Подарки семье','Медицина','Стоматология','Аптека','Спортзал','Парикмахерская','Косметика и уход','Одежда и обувь','Аксессуары','Развлечения','Хобби','Путешествия','Отели и перелёты','Мобильная связь','Подписки','Облачные сервисы','Проценты по кредитам','Банковские комиссии','Брокерские комиссии','Страхование жизни','Налоги','Иммиграция/визы','Юристы по иммиграции','Переводы документов','Образование','Домашние животные','Благотворительность','Подарки друзьям','Непредвиденные','Прочие расходы'];
const SETUPS = ['Breakout','Pullback','Reversal','Gap-and-Go','VWAP Bounce','Opening Range','Trend','News','Scalp'];
const SESSIONS = ['Pre-market','Open (9:30-10:30)','Mid-day','Close (15:00-16:00)','After-hours'];
const MISTAKES = ['—','FOMO','Revenge','Без стопа','Передержал','Вышел рано','Пересайз','Нарушил план'];
const INV_TYPES = ['Акции','ETF','Облигации','Криптовалюта','REIT','Прочее'];
const GOAL_ICONS = ['🗽','🛡️','🎓','🌴','🏠','🚗','💍','✈️','📚','🎯','💼','🏖️','🎸','💎','⛵','🏔️','🎨','🏥','👶','🐶'];
const MOODS = [{ e: '🔥', l: 'Огонь' },{ e: '😊', l: 'Хорошо' },{ e: '😐', l: 'Ровно' },{ e: '😔', l: 'Спад' },{ e: '😡', l: 'Злой' },{ e: '😴', l: 'Устал' }];

const today = () => new Date().toISOString().split('T')[0];
const mStr = (d = new Date()) => d.toISOString().slice(0, 7);
const daysAgo = n => new Date(Date.now() - n * 86400000).toISOString().split('T')[0];
const parseDate = s => new Date(s + 'T00:00:00');

const fmt = (n) => {
  if (!n && n !== 0) return '$0';
  const neg = n < 0, abs = Math.abs(n);
  const s = abs >= 1000 ? abs.toLocaleString('en-US', { maximumFractionDigits: 0 }) : abs.toFixed(2).replace(/\.00$/, '');
  return (neg ? '−$' : '$') + s;
};
const fmtShort = (n) => {
  const abs = Math.abs(n);
  if (abs >= 1000) return (n < 0 ? '−$' : '$') + (abs / 1000).toFixed(abs >= 10000 ? 0 : 1) + 'k';
  return fmt(n);
};
const fmtFull = (n) => {
  if (!n && n !== 0) return '$0';
  const neg = n < 0, abs = Math.abs(n);
  return (neg ? '−$' : '$') + abs.toLocaleString('en-US', { maximumFractionDigits: 0 });
};
const fmtDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  const m = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  return `${dt.getDate()} ${m[dt.getMonth()]}`;
};
const fmtMonth = ms => {
  const [y, m] = ms.split('-');
  return `${['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'][parseInt(m)-1]} ${y.slice(2)}`;
};
const fullDate = () => {
  const d = new Date();
  const days = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
  const ms = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  return `${days[d.getDay()]}, ${d.getDate()} ${ms[d.getMonth()]}`;
};
const haptic = p => { if (navigator.vibrate) try { navigator.vibrate({light:10,medium:20,success:[10,20,10],error:[50,20,50]}[p] || 10); } catch (e) {} };

const getDefaults = (onboarded = true) => ({
  onboarded,
  user: { name: onboarded ? 'Алексей' : '', initial: onboarded ? 'А' : '' },
  settings: { currency: '$', deposit: 25000, riskPerTrade: 0.01, dailyLossLimit: 0.03, emergencyMonths: 6 },
  transactions: onboarded ? [
    { id: 1, type: 'income', date: today(), category: 'Зарплата (основная)', amount: 8500, description: 'Основная работа' },
    { id: 2, type: 'expense', date: today(), category: 'Аренда жилья', amount: 2500, description: 'Квартира' },
    { id: 3, type: 'expense', date: today(), category: 'Няня', amount: 2000, description: '' },
    { id: 4, type: 'expense', date: today(), category: 'Продукты питания', amount: 180, description: 'Whole Foods' },
    { id: 5, type: 'income', date: daysAgo(1), category: 'Трейдинг (итог)', amount: 245, description: 'Итог дня' }
  ] : [],
  goals: onboarded ? [
    { id: 1, name: 'Переезд в США', icon: '🗽', target: 100000, saved: 15000, monthlyContrib: 2000, priority: 1, deadline: '' },
    { id: 2, name: 'Финансовая подушка', icon: '🛡️', target: 40000, saved: 12000, monthlyContrib: 1500, priority: 2, deadline: '' },
    { id: 3, name: 'Образование ребёнка', icon: '🎓', target: 60000, saved: 4500, monthlyContrib: 400, priority: 3, deadline: '' },
    { id: 4, name: 'Отпуск с семьёй', icon: '🌴', target: 8000, saved: 2500, monthlyContrib: 500, priority: 4, deadline: '' }
  ] : [],
  trades: onboarded ? [
    { id: 1, date: today(), entryTime: '09:35', exitTime: '09:52', ticker: 'TSLA', setup: 'Opening Range', session: 'Open (9:30-10:30)', side: 'Long', entry: 248.50, stop: 247.00, tp: 251.50, exit: 251.20, qty: 100, commission: 2, discipline: 5, mistake: '—', notes: 'По плану' },
    { id: 2, date: today(), entryTime: '10:15', exitTime: '10:28', ticker: 'AAPL', setup: 'VWAP Bounce', session: 'Open (9:30-10:30)', side: 'Long', entry: 212.30, stop: 211.50, tp: 214.00, exit: 211.80, qty: 50, commission: 1, discipline: 3, mistake: 'Вышел рано', notes: '' },
    { id: 3, date: daysAgo(2), entryTime: '14:20', exitTime: '14:45', ticker: 'NVDA', setup: 'Pullback', session: 'Mid-day', side: 'Short', entry: 155.80, stop: 157.00, tp: 153.00, exit: 153.50, qty: 30, commission: 1.5, discipline: 4, mistake: '—', notes: '' },
    { id: 4, date: daysAgo(5), entryTime: '09:45', exitTime: '10:10', ticker: 'META', setup: 'Breakout', session: 'Open (9:30-10:30)', side: 'Long', entry: 710.50, stop: 708.00, tp: 715.00, exit: 714.20, qty: 20, commission: 1, discipline: 5, mistake: '—', notes: '' },
    { id: 5, date: daysAgo(8), entryTime: '10:35', exitTime: '10:48', ticker: 'SPY', setup: 'VWAP Bounce', session: 'Open (9:30-10:30)', side: 'Long', entry: 615.20, stop: 614.50, tp: 617.00, exit: 614.30, qty: 50, commission: 1, discipline: 2, mistake: 'Без стопа', notes: 'Нарушил правила' },
    { id: 6, date: daysAgo(12), entryTime: '14:00', exitTime: '14:22', ticker: 'QQQ', setup: 'Trend', session: 'Mid-day', side: 'Long', entry: 540.00, stop: 538.50, tp: 543.00, exit: 542.10, qty: 40, commission: 1, discipline: 4, mistake: '—', notes: '' }
  ] : [],
  netWorth: { cash: 2000, bank: 8000, deposits: 4000, brokerage: 32000, crypto: 1500, realEstate: 0, car: 15000, other: 0, mortgage: 0, carLoan: 5000, creditCards: 1200, otherDebt: 0 },
  netWorthHistory: (() => {
    const h = []; const now = new Date(); let base = 40000;
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      base += Math.random() * 2500 + 500;
      h.push({ month: mStr(d), value: Math.round(base) });
    }
    return h;
  })(),
  budget: onboarded ? { 'Аренда жилья': 2500, 'Продукты питания': 800, 'Кафе и рестораны': 200, 'Доставка еды': 100, 'Бензин': 150, 'Няня': 2000, 'Развлечения': 150, 'Мобильная связь': 50 } : {},
  investments: onboarded ? [
    { id: 1, ticker: 'AAPL', type: 'Акции', shares: 20, avgPrice: 185, currentPrice: 225, notes: '' },
    { id: 2, ticker: 'VOO', type: 'ETF', shares: 30, avgPrice: 410, currentPrice: 495, notes: 'S&P 500' },
    { id: 3, ticker: 'BTC', type: 'Криптовалюта', shares: 0.015, avgPrice: 45000, currentPrice: 72000, notes: '' }
  ] : [],
  watchlist: onboarded ? [
    { id: 1, ticker: 'TSLA', targetPrice: 260, notes: 'Ждём пробой 255' },
    { id: 2, ticker: 'NVDA', targetPrice: 140, notes: 'Отбой от поддержки' }
  ] : [],
  journal: onboarded ? [
    { id: 1, date: today(), mood: '😊', text: 'Дисциплинированный день, придерживался плана' }
  ] : [],
});

const stats = (data) => {
  const now = new Date(), tm = mStr(now), lm = mStr(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const thisM = data.transactions.filter(t => t.date.startsWith(tm));
  const lastM = data.transactions.filter(t => t.date.startsWith(lm));
  const inc = thisM.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const exp = thisM.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const incL = lastM.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expL = lastM.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const nw = data.netWorth;
  const ta = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const tl = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  return { incomeMonth: inc, expenseMonth: exp, savingsRate: inc > 0 ? (inc - exp) / inc : 0, netWorth: ta - tl, netGrowth: inc - exp, incomeGrowth: incL > 0 ? Math.round(((inc - incL) / incL) * 100) : 0, expenseGrowth: expL > 0 ? Math.round(((exp - expL) / expL) * 100) : 0, totalAssets: ta, totalLiab: tl };
};
const tradePnl = t => (t.side === 'Long' ? 1 : -1) * (t.exit - t.entry) * t.qty - (t.commission || 0);
const tradeR = t => { const r = Math.abs(t.entry - t.stop) * t.qty; return r > 0 ? tradePnl(t) / r : 0; };
const tradeStats = trades => {
  if (!trades.length) return { winRate: 0, pf: 0, avgR: 0, totalPnl: 0, tradesToday: 0, pnlToday: 0, avgDiscipline: 0 };
  const pnls = trades.map(tradePnl);
  const wins = pnls.filter(p => p > 0), losses = pnls.filter(p => p < 0);
  const gp = wins.reduce((a, b) => a + b, 0), gl = Math.abs(losses.reduce((a, b) => a + b, 0));
  const rs = trades.map(tradeR);
  const t2 = trades.filter(t => t.date === today());
  return { winRate: wins.length / trades.length, pf: gl > 0 ? gp / gl : (gp > 0 ? 999 : 0), avgR: rs.reduce((a, b) => a + b, 0) / rs.length, totalPnl: pnls.reduce((a, b) => a + b, 0), tradesToday: t2.length, pnlToday: t2.map(tradePnl).reduce((a, b) => a + b, 0), avgDiscipline: trades.reduce((s, t) => s + (t.discipline || 0), 0) / trades.length };
};
const groupStats = (trades, keyFn) => {
  const g = {};
  trades.forEach(t => { const k = keyFn(t); (g[k] = g[k] || []).push(t); });
  return Object.entries(g).map(([name, ts]) => {
    const pnls = ts.map(tradePnl);
    const wins = pnls.filter(p => p > 0).length;
    const rs = ts.map(tradeR);
    return { name, count: ts.length, winRate: wins / ts.length, avgR: rs.reduce((a, b) => a + b, 0) / rs.length, total: pnls.reduce((a, b) => a + b, 0) };
  }).sort((a, b) => b.total - a.total);
};
const mistakeStats = trades => {
  const wm = trades.filter(t => t.mistake && t.mistake !== '—');
  const g = {};
  wm.forEach(t => { (g[t.mistake] = g[t.mistake] || []).push(t); });
  return Object.entries(g).map(([name, ts]) => ({ name, count: ts.length, totalLoss: ts.map(tradePnl).reduce((a, b) => a + b, 0) })).sort((a, b) => a.totalLoss - b.totalLoss);
};
const healthScore = data => {
  const s = stats(data), ts = tradeStats(data.trades);
  const mg = data.goals.find(g => g.priority === 1) || data.goals[0];
  let sp = 0;
  if (s.savingsRate >= 0.3) sp = 40; else if (s.savingsRate >= 0.2) sp = 30; else if (s.savingsRate >= 0.1) sp = 20; else if (s.savingsRate > 0) sp = 10;
  const gp = s.netGrowth > 0 ? 20 : s.netGrowth === 0 ? 10 : 0;
  const dp = Math.round(ts.avgDiscipline * 4);
  const gProg = mg ? Math.min(1, mg.saved / mg.target) : 0;
  const glp = Math.round(gProg * 20);
  const tot = sp + gp + dp + glp;
  let v = 'Плохо', c = '#b91c1c';
  if (tot >= 80) { v = 'Отлично'; c = '#047857'; }
  else if (tot >= 60) { v = 'Хорошо'; c = '#047857'; }
  else if (tot >= 40) { v = 'Средне'; c = '#d97706'; }
  return { total: tot, verdict: v, verdictColor: c, parts: [
    { label: 'Норма сбережений', value: sp, max: 40, hint: `${(s.savingsRate * 100).toFixed(0)}%` },
    { label: 'Рост капитала', value: gp, max: 20, hint: s.netGrowth > 0 ? `+${fmtShort(s.netGrowth)}/мес` : 'нет роста' },
    { label: 'Дисциплина трейдинга', value: dp, max: 20, hint: `${ts.avgDiscipline.toFixed(1)}/5` },
    { label: 'Прогресс по цели', value: glp, max: 20, hint: `${(gProg * 100).toFixed(0)}%` }
  ]};
};
const scenarios = data => {
  const mg = data.goals.find(g => g.priority === 1) || data.goals[0];
  if (!mg) return [];
  const s = stats(data);
  const rem = mg.target - mg.saved;
  if (rem <= 0) return [];
  const cm = Math.ceil(rem / mg.monthlyContrib);
  const re = s.expenseMonth * 0.1;
  return [
    { title: 'Добавить $500/мес', icon: '📈', newContrib: mg.monthlyContrib + 500, newMonths: Math.ceil(rem / (mg.monthlyContrib + 500)) },
    { title: 'Сократить расходы на 10%', icon: '✂️', newContrib: mg.monthlyContrib + re, newMonths: Math.ceil(rem / (mg.monthlyContrib + re)) },
    { title: 'Улучшить трейдинг (+$500/мес)', icon: '🎯', newContrib: mg.monthlyContrib + 500, newMonths: Math.ceil(rem / (mg.monthlyContrib + 500)) },
    { title: 'Всё вместе 🔥', icon: '🚀', newContrib: mg.monthlyContrib + 500 + re + 500, newMonths: Math.ceil(rem / (mg.monthlyContrib + 500 + re + 500)) }
  ].map(sc => ({ ...sc, saved: cm - sc.newMonths, currentMonths: cm })).filter(sc => sc.saved > 0);
};
const budgetUsage = data => {
  const tm = mStr();
  const exp = data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(tm));
  return Object.entries(data.budget || {}).map(([c, l]) => {
    const sp = exp.filter(t => t.category === c).reduce((s, t) => s + t.amount, 0);
    const pct = l > 0 ? sp / l : 0;
    return { category: c, limit: l, spent: sp, pct, status: pct >= 1 ? 'over' : pct >= 0.8 ? 'warning' : 'ok' };
  }).sort((a, b) => b.pct - a.pct);
};
const portfolio = data => (data.investments || []).map(i => {
  const v = i.shares * i.currentPrice, c = i.shares * i.avgPrice;
  return { ...i, value: v, cost: c, pnl: v - c, pnlPct: c > 0 ? (v - c) / c : 0 };
}).sort((a, b) => b.value - a.value);
const monthsToGoal = g => g.saved >= g.target ? 0 : (!g.monthlyContrib ? '∞' : Math.ceil((g.target - g.saved) / g.monthlyContrib));

const monthlyIE = (data, n = 6) => {
  const now = new Date(), arr = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = mStr(d);
    const t = data.transactions.filter(x => x.date.startsWith(m));
    const inc = t.filter(x => x.type === 'income').reduce((s, x) => s + x.amount, 0);
    const exp = t.filter(x => x.type === 'expense').reduce((s, x) => s + x.amount, 0);
    arr.push({ month: m, label: fmtMonth(m), income: inc, expense: exp, savings: inc - exp });
  }
  return arr;
};
const expenseBreakdown = data => {
  const tm = mStr();
  const exp = data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(tm));
  const g = {};
  exp.forEach(t => { g[t.category] = (g[t.category] || 0) + t.amount; });
  const tot = Object.values(g).reduce((s, v) => s + v, 0);
  return Object.entries(g).map(([c, a]) => ({ category: c, amount: a, pct: tot > 0 ? a / tot : 0 })).sort((a, b) => b.amount - a.amount);
};
const cumPnl = trades => {
  const s = [...trades].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  let c = 0;
  return s.map(t => { c += tradePnl(t); return { value: c }; });
};
const pnlByDay = trades => {
  const days = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  const r = days.map((d, i) => ({ day: d, idx: i, pnl: 0, count: 0 }));
  trades.forEach(t => { const i = new Date(t.date).getDay(); r[i].pnl += tradePnl(t); r[i].count++; });
  return [...r.slice(1, 6), r[6], r[0]].filter(x => x.count > 0);
};
const nwHistory = data => {
  const h = data.netWorthHistory || [];
  const nw = data.netWorth;
  const ta = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const tl = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  const cur = ta - tl, cm = mStr();
  const u = h.map(x => x.month === cm ? { ...x, value: cur } : x);
  if (!u.find(x => x.month === cm)) u.push({ month: cm, value: cur });
  return u.slice(-12);
};
const computeStreak = data => {
  // Unique days where any tx or trade or journal was recorded
  const days = new Set();
  data.transactions.forEach(t => days.add(t.date));
  data.trades.forEach(t => days.add(t.date));
  (data.journal || []).forEach(j => days.add(j.date));
  if (!days.size) return 0;
  let streak = 0;
  let check = new Date();
  for (let i = 0; i < 400; i++) {
    const ds = check.toISOString().split('T')[0];
    if (days.has(ds)) { streak++; check.setDate(check.getDate() - 1); }
    else if (i === 0) { check.setDate(check.getDate() - 1); }
    else break;
  }
  return streak;
};
const daysLeftInMonth = () => {
  const d = new Date();
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  return last.getDate() - d.getDate();
};
const tradeHeatmapData = (trades, weeks = 12) => {
  const now = new Date();
  const days = [];
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    const dayTrades = trades.filter(t => t.date === ds);
    const pnl = dayTrades.map(tradePnl).reduce((a, b) => a + b, 0);
    days.push({ date: ds, pnl, count: dayTrades.length, dow: d.getDay() });
  }
  return days;
};
const tradesToCsv = trades => {
  const headers = ['Date','Time In','Time Out','Ticker','Side','Setup','Session','Entry','Stop','TP','Exit','Qty','Commission','P&L','R','Discipline','Mistake','Notes'];
  const rows = trades.map(t => [t.date, t.entryTime || '', t.exitTime || '', t.ticker, t.side, t.setup, t.session, t.entry, t.stop, t.tp, t.exit, t.qty, t.commission || 0, tradePnl(t).toFixed(2), tradeR(t).toFixed(2), t.discipline, t.mistake || '', (t.notes || '').replace(/"/g, '""').replace(/\n/g, ' ')]);
  return [headers, ...rows].map(r => r.map(c => typeof c === 'string' && (c.includes(',') || c.includes('"')) ? `"${c}"` : c).join(',')).join('\n');
};

// ==========================================
// MAIN APP
// ==========================================
export default function App() {
  const [tab, setTab] = useState('home');
  const [moreSection, setMoreSection] = useState(null);
  const [data, setData] = useState(null);
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [quickMenu, setQuickMenu] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const d = getDefaults(true);
        if (!p.budget) p.budget = d.budget;
        if (!p.investments) p.investments = d.investments;
        if (!p.netWorthHistory) p.netWorthHistory = d.netWorthHistory;
        if (!p.watchlist) p.watchlist = [];
        if (!p.journal) p.journal = [];
        if (p.onboarded === undefined) p.onboarded = true;
        setData(p);
      } else setData(getDefaults(false));
    } catch (e) { setData(getDefaults(false)); }
  }, []);

  const save = async (d) => {
    setData(d);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch (e) {}
  };
  const showToast = (msg, type = 'success') => { haptic(type === 'error' ? 'error' : 'success'); setToastMsg({ msg, type }); setTimeout(() => setToastMsg(null), 2500); };
  const confirm = opts => setConfirmState(opts);
  const resetData = async () => { await save(getDefaults(true)); setMoreSection(null); showToast('Данные сброшены'); };

  if (!data) return <div className="min-h-screen flex items-center justify-center" style={{ background: '#faf8f3' }}><div className="font-serif italic text-lg animate-pulse" style={{ color: '#6b5d4a' }}>Загрузка...</div></div>;
  if (!data.onboarded) return <Onboarding onComplete={(user, settings, goal) => save({ ...getDefaults(true), onboarded: true, user, settings: { ...getDefaults(true).settings, ...settings }, goals: goal ? [goal] : [], transactions: [], trades: [], budget: {}, investments: [], watchlist: [], journal: [], netWorth: { cash: 0, bank: 0, deposits: 0, brokerage: settings.deposit || 0, crypto: 0, realEstate: 0, car: 0, other: 0, mortgage: 0, carLoan: 0, creditCards: 0, otherDebt: 0 } })} />;

  const p = { data, save, showToast, confirm, setEditing };
  const goBack = () => setMoreSection(null);

  return (
    <div className="min-h-screen" style={{ background: '#faf8f3', color: '#1a1612' }}>
      <div className="max-w-md mx-auto safe-bottom relative">
        {tab === 'home' && <Dashboard {...p} setTab={setTab} setMoreSection={setMoreSection} />}
        {tab === 'tx' && <Transactions {...p} onAdd={() => setModal('tx')} />}
        {tab === 'trades' && <Trades {...p} onAdd={() => setModal('trade')} setMoreSection={setMoreSection} />}
        {tab === 'goals' && <Goals {...p} onAddNew={() => setModal('goal')} onPlus={(id) => setModal({ type: 'addToGoal', id })} />}
        {tab === 'more' && !moreSection && <More setMoreSection={setMoreSection} confirm={confirm} resetData={resetData} />}
        {tab === 'more' && moreSection === 'analysis' && <Analysis data={data} onBack={goBack} />}
        {tab === 'more' && moreSection === 'charts' && <Charts data={data} onBack={goBack} />}
        {tab === 'more' && moreSection === 'budget' && <Budget {...p} onBack={goBack} />}
        {tab === 'more' && moreSection === 'investments' && <Investments {...p} onBack={goBack} onAdd={() => setModal('investment')} />}
        {tab === 'more' && moreSection === 'capital' && <Capital data={data} save={save} onBack={goBack} />}
        {tab === 'more' && moreSection === 'export' && <ExportImport data={data} save={save} onBack={goBack} showToast={showToast} confirm={confirm} />}
        {tab === 'more' && moreSection === 'calculator' && <PositionCalculator data={data} onBack={goBack} />}
        {tab === 'more' && moreSection === 'watchlist' && <Watchlist {...p} onBack={goBack} onAdd={() => setModal('watch')} />}
        {tab === 'more' && moreSection === 'journal' && <Journal {...p} onBack={goBack} onAdd={() => setModal('journal')} />}
        {tab === 'more' && moreSection === 'instructions' && <Instructions onBack={goBack} />}
        {tab === 'more' && moreSection === 'profile' && <Profile data={data} save={save} onBack={goBack} showToast={showToast} />}
        {tab === 'more' && moreSection === 'settings' && <SettingsScreen data={data} save={save} onBack={goBack} />}
        {tab === 'more' && moreSection === 'about' && <About onBack={goBack} />}
        {tab === 'more' && moreSection === 'tradeStats' && <TradeStatsScreen data={data} onBack={goBack} />}
      </div>
      {tab !== 'more' && <FAB onClick={() => { haptic('light'); setQuickMenu(true); }} />}
      {quickMenu && <QuickAddMenu onClose={() => setQuickMenu(false)} onPick={(type) => { setQuickMenu(false); setModal(type); }} />}
      {modal === 'tx' && <TxModal {...p} onClose={() => setModal(null)} editing={null} defaultType="expense" />}
      {modal === 'income' && <TxModal {...p} onClose={() => setModal(null)} editing={null} defaultType="income" />}
      {modal === 'expense' && <TxModal {...p} onClose={() => setModal(null)} editing={null} defaultType="expense" />}
      {editing && editing._kind === 'tx' && <TxModal {...p} onClose={() => setEditing(null)} editing={editing} />}
      {modal === 'trade' && <TradeModal {...p} onClose={() => setModal(null)} editing={null} />}
      {editing && editing._kind === 'trade' && <TradeModal {...p} onClose={() => setEditing(null)} editing={editing} />}
      {modal === 'goal' && <GoalModal {...p} onClose={() => setModal(null)} editing={null} />}
      {editing && editing._kind === 'goal' && <GoalModal {...p} onClose={() => setEditing(null)} editing={editing} />}
      {modal && modal.type === 'addToGoal' && <AddToGoalModal {...p} onClose={() => setModal(null)} goalId={modal.id} />}
      {modal === 'investment' && <InvestmentModal {...p} onClose={() => setModal(null)} editing={null} />}
      {editing && editing._kind === 'investment' && <InvestmentModal {...p} onClose={() => setEditing(null)} editing={editing} />}
      {modal === 'watch' && <WatchlistModal {...p} onClose={() => setModal(null)} editing={null} />}
      {editing && editing._kind === 'watch' && <WatchlistModal {...p} onClose={() => setEditing(null)} editing={editing} />}
      {modal === 'journal' && <JournalModal {...p} onClose={() => setModal(null)} editing={null} />}
      {editing && editing._kind === 'journal' && <JournalModal {...p} onClose={() => setEditing(null)} editing={editing} />}
      {confirmState && <ConfirmModal {...confirmState} onClose={() => setConfirmState(null)} />}
      {toastMsg && <Toast {...toastMsg} />}
      <BottomNav tab={tab} setTab={(t) => { haptic('light'); setTab(t); setMoreSection(null); }} />
    </div>
  );
}

// SHARED UI
const Header = ({ title, subtitle, right, serif }) => (
  <div className="px-5 pt-5 pb-3 flex justify-between items-start">
    <div>
      {subtitle && <div className="text-xs" style={{ color: '#5a5550' }}>{subtitle}</div>}
      <div className={`${serif ? 'font-serif' : ''} text-2xl`} style={{ letterSpacing: serif ? '-1.5px' : '-0.5px', fontWeight: serif ? 400 : 700 }}>{title}</div>
    </div>
    {right}
  </div>
);
const SubHeader = ({ title, subtitle, onBack, right }) => (
  <div className="px-4 pt-5 pb-3 flex items-center gap-3">
    <button onClick={() => { haptic('light'); onBack(); }} className="w-9 h-9 rounded-xl bg-white border flex items-center justify-center flex-shrink-0" style={{ borderColor: '#ebe5da' }}>
      <ChevronLeft size={18} />
    </button>
    <div className="flex-1 min-w-0">
      {subtitle && <div className="text-xs truncate" style={{ color: '#5a5550' }}>{subtitle}</div>}
      <div className="font-serif text-2xl truncate" style={{ letterSpacing: '-1.2px', lineHeight: 1 }}>{title}</div>
    </div>
    {right}
  </div>
);
const EmptyState = ({ icon, title, message, actionLabel, onAction }) => (
  <div className="bg-white rounded-2xl p-10 text-center border" style={{ borderColor: '#ebe5da' }}>
    <div className="text-5xl mb-2">{icon}</div>
    <div className="font-serif text-lg font-medium" style={{ letterSpacing: '-0.3px' }}>{title}</div>
    {message && <div className="text-[13px] mt-1" style={{ color: '#5a5550' }}>{message}</div>}
    {actionLabel && <button onClick={onAction} className="mt-4 px-5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: '#1a1612' }}>{actionLabel}</button>}
  </div>
);
const BottomNav = ({ tab, setTab }) => (
  <div className="fixed bottom-0 left-0 right-0 z-20 flex justify-around py-2 backdrop-blur border-t" style={{ background: 'rgba(255,255,255,.92)', borderColor: '#ebe5da', paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}>
    <div className="w-full max-w-md mx-auto flex justify-around">
      {[{k:'home',i:Home,l:'Главная'},{k:'tx',i:Wallet,l:'Операции'},{k:'trades',i:TrendingUp,l:'Трейдинг'},{k:'goals',i:Target,l:'Цели'},{k:'more',i:MoreHorizontal,l:'Ещё'}].map(it => {
        const Ic = it.i, active = tab === it.k;
        return (
          <button key={it.k} onClick={() => setTab(it.k)} className="flex flex-col items-center gap-0.5 px-3 py-1.5">
            <Ic size={22} strokeWidth={active ? 2.5 : 1.8} style={{ color: active ? '#1a1612' : '#9e9891' }} />
            <span className="text-[10px] font-medium" style={{ color: active ? '#1a1612' : '#9e9891' }}>{it.l}</span>
          </button>
        );
      })}
    </div>
  </div>
);
const Toast = ({ msg, type }) => (
  <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-2xl text-white text-sm font-medium flex items-center gap-2 shadow-lg" style={{ background: type === 'error' ? '#b91c1c' : '#1a1612', boxShadow: '0 10px 30px rgba(0,0,0,.2)' }}>
    {type === 'error' ? <AlertTriangle size={16} /> : <Check size={16} strokeWidth={2.5} />}{msg}
  </div>
);
const ConfirmModal = ({ title, message, confirmText = 'Удалить', cancelText = 'Отмена', onConfirm, onClose, variant = 'danger' }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-6" style={{ background: 'rgba(26,22,18,.55)' }} onClick={onClose}>
    <div className="w-full max-w-sm rounded-3xl p-6 text-center" style={{ background: 'white' }} onClick={e => e.stopPropagation()}>
      <div className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-3" style={{ background: variant === 'danger' ? '#fef2f2' : '#ecfdf5' }}>
        <AlertTriangle size={26} style={{ color: variant === 'danger' ? '#b91c1c' : '#047857' }} />
      </div>
      <div className="font-serif text-xl font-medium" style={{ letterSpacing: '-0.5px' }}>{title}</div>
      {message && <div className="text-[13px] mt-2 leading-relaxed" style={{ color: '#5a5550' }}>{message}</div>}
      <div className="mt-5 flex gap-2">
        <button onClick={() => { haptic('light'); onClose(); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold border" style={{ borderColor: '#ebe5da', color: '#1a1612' }}>{cancelText}</button>
        <button onClick={() => { haptic('medium'); onConfirm(); onClose(); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white" style={{ background: variant === 'danger' ? '#b91c1c' : '#047857' }}>{confirmText}</button>
      </div>
    </div>
  </div>
);
const FAB = ({ onClick }) => (
  <button onClick={onClick} className="fixed right-5 z-30 w-14 h-14 rounded-full text-white flex items-center justify-center shadow-xl active:scale-95 transition-transform"
    style={{ bottom: 'calc(max(0.5rem, env(safe-area-inset-bottom)) + 65px)', background: 'linear-gradient(135deg, #1a1612 0%, #3d3426 100%)', boxShadow: '0 10px 30px rgba(0,0,0,.25)' }}>
    <Plus size={26} strokeWidth={2.5} />
  </button>
);
const QuickAddMenu = ({ onClose, onPick }) => (
  <div className="fixed inset-0 z-40 flex items-end justify-center" style={{ background: 'rgba(26,22,18,.55)' }} onClick={onClose}>
    <div className="w-full max-w-md rounded-t-3xl p-4 pb-8" style={{ background: '#faf8f3' }} onClick={e => e.stopPropagation()}>
      <div className="w-12 h-1 rounded-full mx-auto mb-4" style={{ background: '#d1d5db' }} />
      <div className="font-serif text-lg mb-3 text-center">Быстрое добавление</div>
      <div className="grid grid-cols-3 gap-2 mb-2">
        <button onClick={() => onPick('income')} className="bg-white rounded-2xl p-4 border flex flex-col items-center gap-2" style={{ borderColor: '#d1fae5' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: '#ecfdf5' }}><ArrowUpRight size={20} style={{ color: '#047857' }} /></div>
          <span className="text-[12px] font-semibold">Доход</span>
        </button>
        <button onClick={() => onPick('expense')} className="bg-white rounded-2xl p-4 border flex flex-col items-center gap-2" style={{ borderColor: '#fecdd3' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: '#fef2f2' }}><ArrowDownRight size={20} style={{ color: '#b91c1c' }} /></div>
          <span className="text-[12px] font-semibold">Расход</span>
        </button>
        <button onClick={() => onPick('trade')} className="bg-white rounded-2xl p-4 border flex flex-col items-center gap-2" style={{ borderColor: '#ebe5da' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: '#f5f0e8' }}><TrendingUp size={20} /></div>
          <span className="text-[12px] font-semibold">Сделка</span>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => onPick('goal')} className="bg-white rounded-2xl p-3 border flex items-center gap-2" style={{ borderColor: '#ebe5da' }}>
          <Target size={16} style={{ color: '#d97706' }} /><span className="text-[12px] font-semibold">Цель</span>
        </button>
        <button onClick={() => onPick('journal')} className="bg-white rounded-2xl p-3 border flex items-center gap-2" style={{ borderColor: '#ebe5da' }}>
          <NotebookPen size={16} style={{ color: '#8b5cf6' }} /><span className="text-[12px] font-semibold">Дневник</span>
        </button>
      </div>
    </div>
  </div>
);
const SearchBar = ({ value, onChange, placeholder }) => (
  <div className="relative mb-3">
    <Search size={16} className="absolute top-1/2 -translate-y-1/2 left-3" style={{ color: '#9e9891' }} />
    <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder || 'Поиск…'}
      className="w-full bg-white rounded-xl pl-9 pr-3 py-2.5 border text-sm focus:outline-none" style={{ borderColor: '#ebe5da' }} />
    {value && <button onClick={() => onChange('')} className="absolute top-1/2 -translate-y-1/2 right-2 p-1"><X size={14} style={{ color: '#9e9891' }} /></button>}
  </div>
);

// CHARTS
const LineChart = ({ data: pts, height = 80, color = '#047857', filled = true }) => {
  if (!pts || pts.length < 2) return null;
  const vals = pts.map(p => p.value);
  const min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  const w = 300, pad = 4, step = (w - pad * 2) / (pts.length - 1);
  const coords = pts.map((p, i) => ({ x: pad + i * step, y: pad + (height - pad * 2) * (1 - (p.value - min) / range) }));
  const path = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ');
  const area = filled ? `${path} L${coords[coords.length-1].x},${height-pad} L${pad},${height-pad} Z` : '';
  const gId = `lc-${color.replace('#','')}-${height}`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} style={{ width: '100%', height }}>
      <defs><linearGradient id={gId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.3" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {filled && <path d={area} fill={`url(#${gId})`} />}
      <path d={path} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={coords[coords.length - 1].x} cy={coords[coords.length - 1].y} r="4" fill={color} />
    </svg>
  );
};
const BarChart = ({ data: items, height = 120, colorFn, labelFn }) => {
  if (!items || !items.length) return null;
  const max = Math.max(...items.map(i => Math.abs(i.value)), 1);
  const w = 300, barW = (w - 20) / items.length - 6;
  return (
    <svg viewBox={`0 0 ${w} ${height + 20}`} style={{ width: '100%', height: height + 20 }}>
      {items.map((it, i) => {
        const h = (Math.abs(it.value) / max) * height;
        const x = 10 + i * (barW + 6);
        const y = it.value >= 0 ? height - h : height;
        const c = colorFn ? colorFn(it) : (it.value >= 0 ? '#047857' : '#b91c1c');
        return <g key={i}>
          <rect x={x} y={y} width={barW} height={h} rx="4" fill={c} opacity="0.9" />
          {labelFn && <text x={x + barW/2} y={height + 14} textAnchor="middle" fontSize="9" fill="#9e9891">{labelFn(it)}</text>}
        </g>;
      })}
    </svg>
  );
};
const DualBarChart = ({ data: items, height = 140 }) => {
  if (!items || !items.length) return null;
  const max = Math.max(...items.flatMap(i => [i.income, i.expense]), 1);
  const w = 300, gW = (w - 20) / items.length, barW = (gW - 6) / 2;
  return (
    <svg viewBox={`0 0 ${w} ${height + 20}`} style={{ width: '100%', height: height + 20 }}>
      {items.map((it, i) => {
        const hi = (it.income / max) * height, he = (it.expense / max) * height;
        const x = 10 + i * gW + (gW - barW * 2 - 2) / 2;
        return <g key={i}>
          <rect x={x} y={height - hi} width={barW} height={hi} rx="3" fill="#047857" opacity="0.9" />
          <rect x={x + barW + 2} y={height - he} width={barW} height={he} rx="3" fill="#b91c1c" opacity="0.9" />
          <text x={x + barW} y={height + 14} textAnchor="middle" fontSize="9" fill="#9e9891">{it.label}</text>
        </g>;
      })}
    </svg>
  );
};
const HBars = ({ items, maxItems = 8 }) => {
  const d = items.slice(0, maxItems);
  const max = Math.max(...d.map(i => i.amount), 1);
  const colors = ['#047857','#059669','#10b981','#34d399','#6ee7b7','#a7f3d0','#d1fae5','#ecfdf5'];
  return <div className="space-y-2">{d.map((it, i) => (
    <div key={it.category}>
      <div className="flex justify-between items-baseline text-[12px] mb-1">
        <span className="truncate pr-2 font-medium">{it.category}</span>
        <span className="font-serif text-sm font-medium">{fmtShort(it.amount)} <span className="text-[10px] ml-1" style={{ color: '#9e9891' }}>{(it.pct * 100).toFixed(0)}%</span></span>
      </div>
      <div className="h-2 rounded-full" style={{ background: '#f4efe5' }}>
        <div className="h-full rounded-full" style={{ width: `${(it.amount / max) * 100}%`, background: colors[i] || '#d1d5db' }} />
      </div>
    </div>
  ))}</div>;
};
const Heatmap = ({ days, weeks = 12 }) => {
  // Group by weeks: 7 rows (dow) × weeks cols
  const grid = [];
  for (let dow = 0; dow < 7; dow++) {
    const row = [];
    for (let w = 0; w < weeks; w++) {
      const idx = w * 7 + dow;
      row.push(days[idx] || null);
    }
    grid.push(row);
  }
  const maxAbs = Math.max(...days.map(d => Math.abs(d?.pnl || 0)), 1);
  const color = d => {
    if (!d || d.count === 0) return '#f4efe5';
    const intensity = Math.min(1, Math.abs(d.pnl) / maxAbs);
    if (d.pnl > 0) return `rgba(4, 120, 87, ${0.2 + intensity * 0.75})`;
    if (d.pnl < 0) return `rgba(185, 28, 28, ${0.2 + intensity * 0.75})`;
    return '#e5e7eb';
  };
  const dowLabels = ['Пн','','Ср','','Пт','',''];
  return (
    <div className="flex gap-1.5">
      <div className="flex flex-col gap-[3px] pr-1 pt-[1px]">
        {dowLabels.map((l, i) => <div key={i} className="text-[9px] h-[14px]" style={{ color: '#9e9891' }}>{l}</div>)}
      </div>
      <div className="flex-1 overflow-x-auto">
        <div className="flex flex-col gap-[3px]">
          {grid.map((row, i) => (
            <div key={i} className="flex gap-[3px]">
              {row.map((d, j) => (
                <div key={j} className="rounded-sm" title={d ? `${d.date}: ${fmt(d.pnl)} (${d.count} сделок)` : ''} style={{ width: '14px', height: '14px', background: color(d) }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
const KpiMini = ({ label, value, sub, color, subColor, icon, highlight }) => (
  <div className="rounded-2xl p-3 border" style={{ background: highlight ? '#ecfdf5' : 'white', borderColor: highlight ? '#d1fae5' : '#ebe5da' }}>
    <div className="flex items-center gap-1 text-[10px] font-semibold tracking-wider" style={{ color: highlight ? '#047857' : '#5a5550' }}>{icon && <span className="text-sm">{icon}</span>}{label}</div>
    <div className="font-serif text-xl font-medium mt-1" style={{ color, letterSpacing: '-0.5px' }}>{value}</div>
    <div className="text-[10px] mt-0.5" style={{ color: subColor || '#9e9891' }}>{sub}</div>
  </div>
);
const StatMini = ({ label, value, color }) => (
  <div className="bg-white rounded-xl p-2.5 text-center border" style={{ borderColor: '#ebe5da' }}>
    <div className="text-[9px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>{label}</div>
    <div className="font-serif text-lg font-medium mt-0.5" style={{ color }}>{value}</div>
  </div>
);

// ==========================================
// ONBOARDING
// ==========================================
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [deposit, setDeposit] = useState('');
  const [goalName, setGoalName] = useState('Переезд в США');
  const [goalIcon, setGoalIcon] = useState('🗽');
  const [goalTarget, setGoalTarget] = useState('100000');
  const [goalMonthly, setGoalMonthly] = useState('');
  const submit = () => {
    haptic('success');
    onComplete(
      { name: name || 'Я', initial: (name[0] || 'Я').toUpperCase() },
      { deposit: parseFloat(deposit) || 0 },
      goalName && goalTarget && goalMonthly ? {
        id: Date.now(), name: goalName, icon: goalIcon,
        target: parseFloat(goalTarget), saved: 0,
        monthlyContrib: parseFloat(goalMonthly), priority: 1, deadline: ''
      } : null
    );
  };
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#faf8f3' }}>
      <div className="safe-top pt-12 px-6 flex-1 flex flex-col">
        <div className="flex gap-1.5 mb-8">
          {[0,1,2].map(i => <div key={i} className="flex-1 h-1 rounded-full" style={{ background: i <= step ? '#1a1612' : '#ebe5da' }} />)}
        </div>

        {step === 0 && (
          <div className="flex-1 flex flex-col">
            <div className="text-5xl mb-5">👋</div>
            <div className="font-serif text-3xl mb-2" style={{ letterSpacing: '-1.5px' }}>Привет!</div>
            <div className="text-[15px] mb-8 leading-relaxed" style={{ color: '#5a5550' }}>Это твоё персональное приложение для управления финансами и трейдингом. Давай быстро настроим — за 30 секунд.</div>
            <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#5a5550' }}>КАК ТЕБЯ ЗОВУТ?</div>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Алексей" autoFocus
              className="w-full bg-white rounded-2xl px-4 py-4 border focus:outline-none font-serif"
              style={{ borderColor: '#ebe5da', fontSize: '22px' }} />
            <div className="mt-auto mb-8 pt-8">
              <button onClick={() => { haptic('medium'); setStep(1); }} disabled={!name}
                className="w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: name ? '#1a1612' : '#9e9891' }}>
                Далее <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="flex-1 flex flex-col">
            <div className="text-5xl mb-5">📊</div>
            <div className="font-serif text-3xl mb-2" style={{ letterSpacing: '-1.5px' }}>Депозит трейдинга</div>
            <div className="text-[15px] mb-8 leading-relaxed" style={{ color: '#5a5550' }}>Сколько у тебя на брокерском счёте? Это нужно для расчёта размера позиции и лимитов по риску.</div>
            <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#5a5550' }}>СУММА В $</div>
            <input type="number" inputMode="decimal" value={deposit} onChange={e => setDeposit(e.target.value)} placeholder="25000" autoFocus
              className="w-full bg-white rounded-2xl px-4 py-4 border focus:outline-none font-serif"
              style={{ borderColor: '#ebe5da', fontSize: '32px', letterSpacing: '-1px' }} />
            <div className="text-[11px] mt-2" style={{ color: '#9e9891' }}>Можешь изменить в настройках в любое время</div>
            <div className="mt-auto mb-8 pt-8 flex gap-2">
              <button onClick={() => setStep(0)} className="px-5 py-4 rounded-2xl border" style={{ borderColor: '#ebe5da' }}><ChevronLeft size={18} /></button>
              <button onClick={() => { haptic('medium'); setStep(2); }} disabled={!deposit}
                className="flex-1 py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: deposit ? '#1a1612' : '#9e9891' }}>
                Далее <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex-1 flex flex-col">
            <div className="text-5xl mb-5">🎯</div>
            <div className="font-serif text-3xl mb-2" style={{ letterSpacing: '-1.5px' }}>Главная мечта</div>
            <div className="text-[15px] mb-5 leading-relaxed" style={{ color: '#5a5550' }}>К чему ты идёшь? Это цель №1 — она будет на главном экране, всегда на виду.</div>
            <div className="text-[11px] font-semibold tracking-wider mb-1.5" style={{ color: '#5a5550' }}>ИКОНКА</div>
            <div className="grid grid-cols-10 gap-1 p-2 bg-white rounded-2xl border mb-3" style={{ borderColor: '#ebe5da' }}>
              {GOAL_ICONS.map(ic => <button key={ic} onClick={() => { haptic('light'); setGoalIcon(ic); }} className="aspect-square rounded-xl flex items-center justify-center text-xl" style={{ background: goalIcon === ic ? '#1a1612' : 'transparent' }}>{ic}</button>)}
            </div>
            <div className="text-[11px] font-semibold tracking-wider mb-1.5" style={{ color: '#5a5550' }}>НАЗВАНИЕ</div>
            <input type="text" value={goalName} onChange={e => setGoalName(e.target.value)} placeholder="Переезд в США"
              className="w-full bg-white rounded-2xl px-4 py-3 border focus:outline-none text-[15px] mb-3" style={{ borderColor: '#ebe5da' }} />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-[11px] font-semibold tracking-wider mb-1.5" style={{ color: '#5a5550' }}>СУММА ЦЕЛИ ($)</div>
                <input type="number" inputMode="decimal" value={goalTarget} onChange={e => setGoalTarget(e.target.value)} placeholder="100000"
                  className="w-full bg-white rounded-2xl px-4 py-3 border focus:outline-none font-serif text-lg" style={{ borderColor: '#ebe5da' }} />
              </div>
              <div>
                <div className="text-[11px] font-semibold tracking-wider mb-1.5" style={{ color: '#5a5550' }}>В МЕС ($)</div>
                <input type="number" inputMode="decimal" value={goalMonthly} onChange={e => setGoalMonthly(e.target.value)} placeholder="2000"
                  className="w-full bg-white rounded-2xl px-4 py-3 border focus:outline-none font-serif text-lg" style={{ borderColor: '#ebe5da' }} />
              </div>
            </div>
            <div className="mt-auto mb-8 pt-8 flex gap-2">
              <button onClick={() => setStep(1)} className="px-5 py-4 rounded-2xl border" style={{ borderColor: '#ebe5da' }}><ChevronLeft size={18} /></button>
              <button onClick={submit} disabled={!goalName || !goalTarget || !goalMonthly}
                className="flex-1 py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: (goalName && goalTarget && goalMonthly) ? 'linear-gradient(135deg, #047857, #065f46)' : '#9e9891' }}>
                Начать путь <Sparkles size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// DASHBOARD
// ==========================================
function Dashboard({ data, save, setTab, setMoreSection, showToast }) {
  const s = useMemo(() => stats(data), [data]);
  const hs = useMemo(() => healthScore(data), [data]);
  const ts = useMemo(() => tradeStats(data.trades), [data.trades]);
  const streak = useMemo(() => computeStreak(data), [data]);
  const dLeft = daysLeftInMonth();
  const america = data.goals.find(g => g.priority === 1) || data.goals[0];
  const todayJournal = (data.journal || []).find(j => j.date === today());
  const advice = useMemo(() => {
    if (s.savingsRate < 0.1) return `Норма сбережений ${(s.savingsRate * 100).toFixed(0)}% — низко. Сократи переменные расходы.`;
    if (america) {
      const saved = Math.ceil((america.target - america.saved) / america.monthlyContrib) - Math.ceil((america.target - america.saved) / (america.monthlyContrib + 500));
      if (saved > 0) return `Добавь $500/мес к «${america.name}» — достигнешь на ${saved} мес раньше.`;
    }
    return `Норма сбережений ${(s.savingsRate * 100).toFixed(0)}% — отличный темп.`;
  }, [s, america]);

  return (
    <div>
      <div className="px-5 pt-5 pb-3 flex justify-between items-center">
        <div>
          <div className="text-sm" style={{ color: '#5a5550' }}>{fullDate()}</div>
          <div className="font-serif text-2xl mt-0.5">Привет, <em className="italic" style={{ color: '#047857' }}>{data.user.name}</em></div>
        </div>
        <button onClick={() => { setTab('more'); setMoreSection('profile'); }} className="w-10 h-10 rounded-full text-white font-serif text-base font-bold flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #d97706, #047857)' }}>{data.user.initial}</button>
      </div>

      {streak > 0 && (
        <div className="mx-4 mb-3 flex gap-2 items-center">
          <div className="flex-1 bg-white rounded-xl px-3 py-2 border flex items-center gap-2" style={{ borderColor: '#fed7aa' }}>
            <Flame size={16} style={{ color: '#ea580c' }} />
            <div><div className="text-[10px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>STREAK</div><div className="text-[13px] font-semibold">{streak} {streak === 1 ? 'день' : streak < 5 ? 'дня' : 'дней'} подряд</div></div>
          </div>
          <div className="flex-1 bg-white rounded-xl px-3 py-2 border flex items-center gap-2" style={{ borderColor: '#ebe5da' }}>
            <Calendar size={16} style={{ color: '#5a5550' }} />
            <div><div className="text-[10px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ДО КОНЦА МЕС</div><div className="text-[13px] font-semibold">{dLeft} {dLeft === 1 ? 'день' : dLeft < 5 ? 'дня' : 'дней'}</div></div>
          </div>
        </div>
      )}

      {america && (() => {
        const monthsNeeded = monthsToGoal(america);
        return (
          <div className="mx-4 mb-3 rounded-3xl p-5 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0a1628 0%, #1e293b 100%)' }}>
            <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full" style={{ background: 'radial-gradient(circle, rgba(217,119,6,.22), transparent 70%)' }} />
            <div className="flex justify-between items-start relative">
              <div>
                <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#fbbf24' }}>ГЛАВНАЯ МЕЧТА</div>
                <div className="font-serif text-lg mt-0.5">{america.icon} {america.name}</div>
              </div>
              <div className="px-3 py-1.5 rounded-full text-xs font-semibold border" style={{ background: 'rgba(255,255,255,.1)', borderColor: 'rgba(255,255,255,.15)', color: '#fbbf24' }}>{((america.saved / america.target) * 100).toFixed(0)}%</div>
            </div>
            <div className="font-serif mt-4" style={{ fontSize: '44px', letterSpacing: '-2.5px', lineHeight: 1 }}>{fmtFull(america.saved)}</div>
            <div className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,.65)' }}>из {fmtFull(america.target)} · осталось {fmtFull(america.target - america.saved)}</div>
            <div className="mt-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.1)' }}>
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, (america.saved / america.target) * 100)}%`, background: 'linear-gradient(90deg, #f59e0b, #fde68a)', boxShadow: '0 0 10px rgba(245,158,11,.5)' }} />
            </div>
            {typeof monthsNeeded === 'number' && monthsNeeded > 0 && (
              <div className="mt-4 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,.1)' }}>
                <div>
                  <div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.6)' }}>ДО ЦЕЛИ</div>
                  <div className="font-serif text-2xl" style={{ color: '#fde68a', letterSpacing: '-1px' }}>≈ {monthsNeeded} {monthsNeeded === 1 ? 'мес' : monthsNeeded < 5 ? 'мес' : 'мес'}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.6)' }}>ПРИ</div>
                  <div className="text-sm font-semibold">{fmt(america.monthlyContrib)}/мес</div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      <button onClick={() => { setTab('more'); setMoreSection('analysis'); }} className="mx-4 mb-3 rounded-2xl p-3.5 border flex items-center gap-3 text-left" style={{ width: 'calc(100% - 2rem)', background: 'white', borderColor: '#ebe5da' }}>
        <div className="relative w-12 h-12 flex-shrink-0">
          <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90">
            <circle cx="24" cy="24" r="20" fill="none" stroke="#f4efe5" strokeWidth="4" />
            <circle cx="24" cy="24" r="20" fill="none" stroke={hs.verdictColor} strokeWidth="4" strokeDasharray={`${(hs.total / 100) * 125.6} 125.6`} strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-serif text-base font-bold" style={{ color: hs.verdictColor }}>{hs.total}</div>
        </div>
        <div className="flex-1">
          <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ЗДОРОВЬЕ ФИНАНСОВ</div>
          <div className="font-serif text-base"><span style={{ color: hs.verdictColor, fontWeight: 600 }}>{hs.verdict}</span> · Анализ и советы</div>
        </div>
        <ChevronRight size={18} style={{ color: '#9e9891' }} />
      </button>

      <div className="px-4 grid grid-cols-3 gap-2 mb-3">
        <KpiMini label="ДОХОД" value={fmtShort(s.incomeMonth)} sub={`${s.incomeGrowth >= 0 ? '↑' : '↓'}${Math.abs(s.incomeGrowth)}% · мес`} color="#047857" icon="↗" />
        <KpiMini label="РАСХОД" value={fmtShort(s.expenseMonth)} sub={s.expenseGrowth >= 0 ? `↑${s.expenseGrowth}%` : `↓${Math.abs(s.expenseGrowth)}% эконом`} color="#1a1612" subColor={s.expenseGrowth < 0 ? '#047857' : '#b91c1c'} icon="↘" />
        <KpiMini label="ОТЛОЖЕНО" value={`${Math.round(s.savingsRate * 100)}%`} sub={s.savingsRate > 0.25 ? '🔥 огонь' : 'растём'} color="#047857" highlight />
      </div>

      <div className="mx-4 mb-3 rounded-2xl p-4 flex gap-3 items-center border" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderColor: '#fbbf24' }}>
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"><Sparkles size={20} style={{ color: '#d97706' }} /></div>
        <div className="flex-1">
          <div className="text-[11px] font-bold tracking-wide" style={{ color: '#78350f' }}>СОВЕТ ДНЯ</div>
          <div className="text-xs font-medium leading-snug mt-0.5" style={{ color: '#1c1917' }}>{advice}</div>
        </div>
      </div>

      {!todayJournal && (
        <button onClick={() => { setTab('more'); setMoreSection('journal'); }} className="mx-4 mb-3 w-[calc(100%-2rem)] bg-white rounded-2xl p-3.5 border flex items-center gap-3 text-left" style={{ borderColor: '#ebe5da' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#f5f3ff' }}><NotebookPen size={18} style={{ color: '#8b5cf6' }} /></div>
          <div className="flex-1"><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ДНЕВНИК</div><div className="text-[13px] font-medium">Запиши как прошёл день</div></div>
          <ChevronRight size={18} style={{ color: '#9e9891' }} />
        </button>
      )}

      <button onClick={() => { setTab('more'); setMoreSection('capital'); }} className="mx-4 bg-white rounded-2xl p-4 flex items-center gap-3 border text-left" style={{ borderColor: '#ebe5da', width: 'calc(100% - 2rem)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#f5f0e8' }}><Wallet size={20} /></div>
        <div className="flex-1">
          <div className="text-[11px]" style={{ color: '#9e9891' }}>Общий капитал</div>
          <div className="font-serif text-xl" style={{ letterSpacing: '-0.8px' }}>{fmtFull(s.netWorth)}</div>
        </div>
        {s.netGrowth > 0 && <div className="px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background: '#ecfdf5', color: '#047857' }}>+{fmtShort(s.netGrowth)}</div>}
      </button>

      {data.trades.length > 0 && (
        <button onClick={() => setTab('trades')} className="mx-4 mt-3 bg-white rounded-2xl p-4 flex items-center gap-3 border text-left" style={{ borderColor: '#ebe5da', width: 'calc(100% - 2rem)' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: ts.pnlToday >= 0 ? '#ecfdf5' : '#fef2f2' }}><TrendingUp size={20} style={{ color: ts.pnlToday >= 0 ? '#047857' : '#b91c1c' }} /></div>
          <div className="flex-1">
            <div className="text-[11px]" style={{ color: '#9e9891' }}>Трейдинг сегодня</div>
            <div className="font-serif text-xl" style={{ color: ts.pnlToday >= 0 ? '#047857' : '#b91c1c', letterSpacing: '-0.5px' }}>{ts.pnlToday >= 0 ? '+' : '−'}{fmt(Math.abs(ts.pnlToday))}</div>
          </div>
          <div className="text-xs text-right" style={{ color: '#9e9891' }}><div>{ts.tradesToday} сделок</div><div>win {(ts.winRate * 100).toFixed(0)}%</div></div>
        </button>
      )}

      <div className="mt-4 px-4 pb-32">
        <div className="flex justify-between items-center mb-2">
          <div className="text-[13px] font-semibold">Последние операции</div>
          <button onClick={() => setTab('tx')} className="text-xs font-medium flex items-center gap-0.5" style={{ color: '#047857' }}>Все <ChevronRight size={14} /></button>
        </div>
        {data.transactions.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-3xl mb-1">📝</div>
            <div className="text-[13px] font-medium">Пока пусто</div>
            <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>Нажми «+» чтобы добавить</div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
            {[...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 4).map(t => (
              <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: t.type === 'income' ? '#ecfdf5' : '#fef2f2' }}>{t.type === 'income' ? <ArrowUpRight size={16} style={{ color: '#047857' }} /> : <ArrowDownRight size={16} style={{ color: '#b91c1c' }} />}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{t.category}</div>
                  <div className="text-xs truncate" style={{ color: '#9e9891' }}>{t.description || fmtDate(t.date)}</div>
                </div>
                <div className="font-serif text-base font-medium" style={{ color: t.type === 'income' ? '#047857' : '#1a1612' }}>{t.type === 'income' ? '+' : '−'}{fmt(t.amount)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// TRANSACTIONS (with search)
// ==========================================
function Transactions({ data, save, onAdd, setEditing, confirm, showToast }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const list = useMemo(() => {
    let a = [...data.transactions].sort((x, y) => y.date.localeCompare(x.date) || y.id - x.id);
    if (filter === 'income') a = a.filter(t => t.type === 'income');
    if (filter === 'expense') a = a.filter(t => t.type === 'expense');
    if (search.trim()) {
      const q = search.toLowerCase();
      a = a.filter(t => (t.category || '').toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q) || String(t.amount).includes(q));
    }
    return a;
  }, [data.transactions, filter, search]);
  const del = (t) => confirm({ title: 'Удалить операцию?', message: `${t.category} · ${fmt(t.amount)}`, onConfirm: async () => { await save({ ...data, transactions: data.transactions.filter(x => x.id !== t.id) }); showToast('Удалено'); } });
  return (
    <div>
      <Header title="Операции" subtitle={`${list.length} из ${data.transactions.length}`} right={<button onClick={onAdd} className="w-10 h-10 rounded-xl text-white flex items-center justify-center" style={{ background: '#1a1612' }}><Plus size={20} strokeWidth={2.5} /></button>} />
      <div className="px-4 pb-32">
        <SearchBar value={search} onChange={setSearch} placeholder="Поиск по категории или описанию" />
        <div className="flex gap-1.5 mb-3 bg-white p-1 rounded-xl border" style={{ borderColor: '#ebe5da' }}>
          {[{k:'all',l:'Все'},{k:'income',l:'Доходы'},{k:'expense',l:'Расходы'}].map(b => (
            <button key={b.k} onClick={() => setFilter(b.k)} className="flex-1 py-2 rounded-lg text-sm font-medium" style={{ background: filter === b.k ? '#1a1612' : 'transparent', color: filter === b.k ? 'white' : '#5a5550' }}>{b.l}</button>
          ))}
        </div>
        {list.length === 0 ? <EmptyState icon={search ? '🔍' : '📝'} title={search ? 'Ничего не найдено' : 'Нет операций'} actionLabel={search ? null : 'Добавить'} onAction={onAdd} /> : (
          <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
            {list.map(t => (
              <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: t.type === 'income' ? '#ecfdf5' : '#fef2f2' }}>{t.type === 'income' ? <ArrowUpRight size={16} style={{ color: '#047857' }} /> : <ArrowDownRight size={16} style={{ color: '#b91c1c' }} />}</div>
                <button onClick={() => setEditing({ ...t, _kind: 'tx' })} className="flex-1 text-left min-w-0">
                  <div className="font-medium text-sm truncate">{t.category}</div>
                  <div className="text-xs truncate" style={{ color: '#9e9891' }}>{t.description || '—'} · {fmtDate(t.date)}</div>
                </button>
                <div className="font-serif text-base font-medium mr-1" style={{ color: t.type === 'income' ? '#047857' : '#1a1612' }}>{t.type === 'income' ? '+' : '−'}{fmt(t.amount)}</div>
                <button onClick={() => del(t)} style={{ color: '#9e9891' }} className="p-1.5"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// TRADES (with search)
// ==========================================
function Trades({ data, save, onAdd, setMoreSection, setEditing, confirm, showToast }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const s = useMemo(() => tradeStats(data.trades), [data.trades]);
  const trades = useMemo(() => {
    let a = [...data.trades].sort((x, y) => y.date.localeCompare(x.date) || y.id - x.id);
    if (filter === 'today') a = a.filter(t => t.date === today());
    if (filter === 'month') a = a.filter(t => t.date.startsWith(mStr()));
    if (filter === 'wins') a = a.filter(t => tradePnl(t) > 0);
    if (filter === 'losses') a = a.filter(t => tradePnl(t) < 0);
    if (search.trim()) {
      const q = search.toLowerCase();
      a = a.filter(t => (t.ticker || '').toLowerCase().includes(q) || (t.setup || '').toLowerCase().includes(q) || (t.mistake || '').toLowerCase().includes(q) || (t.notes || '').toLowerCase().includes(q));
    }
    return a;
  }, [data.trades, filter, search]);
  const del = (t) => confirm({ title: 'Удалить сделку?', message: `${t.ticker} · ${t.setup}`, onConfirm: async () => { await save({ ...data, trades: data.trades.filter(x => x.id !== t.id) }); showToast('Удалено'); } });
  const limitLeft = data.settings.deposit * data.settings.dailyLossLimit + Math.min(0, s.pnlToday);
  const rpt = data.settings.deposit * data.settings.riskPerTrade;
  return (
    <div>
      <div className="px-5 pt-5 pb-3 flex justify-between items-center">
        <div>
          <div className="flex gap-1.5 items-center"><div className="w-2 h-2 rounded-full" style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }} /><span className="text-[11px] font-semibold tracking-wide" style={{ color: '#047857' }}>РЫНОК ОТКРЫТ</span></div>
          <div className="font-serif text-2xl mt-1" style={{ letterSpacing: '-1.2px' }}>Трейдинг</div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMoreSection('calculator')} className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center" style={{ borderColor: '#ebe5da' }}><Calculator size={18} /></button>
          <button onClick={onAdd} className="w-10 h-10 rounded-xl text-white flex items-center justify-center" style={{ background: '#1a1612' }}><Plus size={20} strokeWidth={2.5} /></button>
        </div>
      </div>
      <div className="px-4 pb-32">
        <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #047857 0%, #065f46 100%)' }}>
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full" style={{ background: 'radial-gradient(circle, rgba(16,185,129,.4), transparent 70%)' }} />
          <div className="flex justify-between items-center relative">
            <div>
              <div className="text-[11px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>P&L · СЕГОДНЯ</div>
              <div className="font-serif mt-0.5" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>{s.pnlToday >= 0 ? '+' : '−'}{fmt(Math.abs(s.pnlToday))}</div>
            </div>
            <div className="backdrop-blur px-3 py-2 rounded-xl text-center" style={{ background: 'rgba(255,255,255,.15)' }}>
              <div className="text-xl font-bold">{s.tradesToday}</div>
              <div className="text-[9px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>СДЕЛКИ</div>
            </div>
          </div>
          <div className="flex justify-between mt-4 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,.15)' }}>
            <div><div className="text-[10px]" style={{ color: 'rgba(255,255,255,.6)' }}>Лимит дня</div><div className="text-[13px] font-semibold">{fmt(limitLeft)} остаток</div></div>
            <div className="text-right"><div className="text-[10px]" style={{ color: 'rgba(255,255,255,.6)' }}>Риск/сделку</div><div className="text-[13px] font-semibold">{fmt(rpt)} ({(data.settings.riskPerTrade * 100).toFixed(0)}%)</div></div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1.5 mb-2">
          <StatMini label="WIN" value={`${(s.winRate * 100).toFixed(0)}%`} color="#047857" />
          <StatMini label="PF" value={s.pf.toFixed(2)} color={s.pf >= 1.5 ? '#047857' : '#d97706'} />
          <StatMini label="AVG R" value={s.avgR.toFixed(2)} color={s.avgR >= 1 ? '#047857' : '#d97706'} />
          <StatMini label="ВСЕГО" value={fmtShort(s.totalPnl)} color={s.totalPnl >= 0 ? '#047857' : '#b91c1c'} />
        </div>
        <button onClick={() => setMoreSection('tradeStats')} className="w-full mb-3 bg-white rounded-2xl py-2.5 border flex items-center justify-center gap-2 text-sm font-medium" style={{ borderColor: '#ebe5da', color: '#047857' }}><BarChart3 size={15} /><span>Полная статистика</span><ChevronRight size={14} /></button>
        <SearchBar value={search} onChange={setSearch} placeholder="Тикер, сетап, ошибка…" />
        <div className="flex gap-1 mb-3 overflow-x-auto">
          {[{k:'all',l:'Все'},{k:'today',l:'Сегодня'},{k:'month',l:'Месяц'},{k:'wins',l:'Прибыль'},{k:'losses',l:'Убытки'}].map(b => (
            <button key={b.k} onClick={() => setFilter(b.k)} className="px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap" style={{ background: filter === b.k ? '#1a1612' : 'white', color: filter === b.k ? 'white' : '#5a5550', border: filter === b.k ? 'none' : '1px solid #ebe5da' }}>{b.l}</button>
          ))}
        </div>
        {trades.length === 0 ? <EmptyState icon={search ? '🔍' : '📈'} title={search ? 'Не найдено' : 'Нет сделок'} actionLabel={search ? null : 'Добавить'} onAction={onAdd} /> : (
          <div className="space-y-2">
            {trades.map(t => {
              const pnl = tradePnl(t), r = tradeR(t), isWin = pnl >= 0;
              return (
                <div key={t.id} className="bg-white rounded-2xl p-3.5 border border-l-4 relative" style={{ borderColor: '#ebe5da', borderLeftColor: isWin ? '#047857' : '#f43f5e' }}>
                  <button onClick={() => setEditing({ ...t, _kind: 'trade' })} className="w-full text-left">
                    <div className="flex justify-between items-start pr-5">
                      <div className="flex gap-2.5 items-center">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: t.side === 'Long' ? '#ecfdf5' : '#fef2f2' }}>{t.side === 'Long' ? <ArrowUpRight size={16} style={{ color: '#047857' }} /> : <ArrowDownRight size={16} style={{ color: '#f43f5e' }} />}</div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>{t.ticker}</div>
                            <div className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ background: t.side === 'Long' ? '#ecfdf5' : '#fef2f2', color: t.side === 'Long' ? '#047857' : '#f43f5e' }}>{t.side.toUpperCase()}</div>
                          </div>
                          <div className="text-[10px] mt-0.5" style={{ color: '#9e9891' }}>{t.setup} · {fmtDate(t.date)}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-serif font-medium text-lg" style={{ color: isWin ? '#047857' : '#f43f5e', letterSpacing: '-0.3px' }}>{isWin ? '+' : '−'}{fmt(Math.abs(pnl))}</div>
                        <div className="text-[10px] font-semibold" style={{ color: isWin ? '#047857' : '#f43f5e' }}>{r >= 0 ? '+' : ''}{r.toFixed(2)}R</div>
                      </div>
                    </div>
                    {t.mistake && t.mistake !== '—' && <div className="mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5" style={{ background: '#fef3c7', color: '#78350f' }}><Sparkles size={12} />{t.mistake}{t.notes && ` · ${t.notes}`}</div>}
                  </button>
                  <button onClick={() => del(t)} className="absolute top-2 right-2 p-1.5" style={{ color: '#9e9891' }}><Trash2 size={13} /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// GOALS
// ==========================================
function Goals({ data, save, onAddNew, onPlus, setEditing, confirm, showToast }) {
  const sorted = [...data.goals].sort((a, b) => a.priority - b.priority);
  const america = sorted[0];
  const del = (g) => confirm({ title: 'Удалить цель?', message: `«${g.name}»`, onConfirm: async () => { await save({ ...data, goals: data.goals.filter(x => x.id !== g.id) }); showToast('Удалено'); } });
  return (
    <div>
      <Header title="Мечты в цифрах" subtitle={`${sorted.length} активные цели`} serif right={<button onClick={onAddNew} className="w-10 h-10 rounded-xl text-white flex items-center justify-center" style={{ background: '#1a1612' }}><Plus size={20} strokeWidth={2.5} /></button>} />
      <div className="px-4 pb-32">
        {sorted.length === 0 ? <EmptyState icon="🎯" title="Ещё нет целей" actionLabel="Новая цель" onAction={onAddNew} /> : <>
          {america && (
            <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0a1628 0%, #1e293b 100%)' }}>
              <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full" style={{ background: 'radial-gradient(circle, rgba(245,158,11,.22), transparent 70%)' }} />
              <div className="flex gap-3.5 items-center relative">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 text-3xl shadow-lg" style={{ background: 'linear-gradient(135deg, #fbbf24, #d97706)' }}>{america.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="inline-block text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded" style={{ background: 'rgba(245,158,11,.2)', color: '#fde68a' }}>✨ ГЛАВНАЯ МЕЧТА</div>
                  <div className="font-serif text-lg mt-1 truncate">{america.name}</div>
                </div>
                <button onClick={() => setEditing({ ...america, _kind: 'goal' })} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,.1)' }}><Edit2 size={14} style={{ color: '#fde68a' }} /></button>
              </div>
              <div className="mt-4 flex justify-between items-baseline">
                <div className="font-serif" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>{fmtFull(america.saved)}</div>
                <div className="text-right"><div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.6)' }}>ОСТАЛОСЬ</div><div className="text-[15px] font-semibold" style={{ color: '#fde68a' }}>{fmtFull(america.target - america.saved)}</div></div>
              </div>
              <div className="mt-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.1)' }}>
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, (america.saved / america.target) * 100)}%`, background: 'linear-gradient(90deg, #fbbf24, #fde68a)', boxShadow: '0 0 12px rgba(245,158,11,.5)' }} />
              </div>
              <div className="mt-4 flex justify-between items-center">
                <div><div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.5)' }}>ЕЖЕМЕСЯЧНО</div><div className="text-sm font-semibold">{fmt(america.monthlyContrib)} · {monthsToGoal(america)} мес</div></div>
                <button onClick={() => onPlus(america.id)} className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1" style={{ background: '#fde68a', color: '#78350f' }}>Пополнить <ChevronRight size={14} /></button>
              </div>
            </div>
          )}
          <div className="space-y-2">
            {sorted.slice(1).map(g => {
              const pct = (g.saved / g.target) * 100;
              const colors = ['#10b981','#f59e0b','#f43f5e','#8b5cf6','#06b6d4','#ec4899'];
              const color = colors[(g.priority - 2) % colors.length];
              return (
                <div key={g.id} className="bg-white rounded-2xl p-3.5 border relative" style={{ borderColor: '#ebe5da' }}>
                  <div className="flex gap-3 items-center">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: `${color}15` }}>{g.icon}</div>
                    <button onClick={() => setEditing({ ...g, _kind: 'goal' })} className="flex-1 min-w-0 text-left">
                      <div className="text-[13px] font-semibold truncate">{g.name}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>{fmt(g.monthlyContrib)}/мес · ≈ {monthsToGoal(g)} мес</div>
                    </button>
                    <div className="flex gap-1.5 items-center">
                      <div className="font-serif text-lg font-medium" style={{ letterSpacing: '-0.3px' }}>{fmtShort(g.saved)}</div>
                      <button onClick={() => onPlus(g.id)} className="w-7 h-7 rounded-lg text-white flex items-center justify-center ml-1" style={{ background: color }}><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                  </div>
                  <div className="h-1 rounded-full mt-3 overflow-hidden" style={{ background: '#f4efe5' }}><div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} /></div>
                  <div className="flex justify-between mt-1.5 text-[10px]" style={{ color: '#9e9891' }}>
                    <span>{pct.toFixed(0)}% · {fmtShort(g.saved)} из {fmtShort(g.target)}</span>
                    <span style={{ color, fontWeight: 600 }}>{pct < 10 ? 'начало' : pct < 40 ? 'на пути' : pct < 80 ? 'близко' : 'финиш'}</span>
                  </div>
                  <button onClick={() => del(g)} className="absolute top-2 right-2 p-1.5 opacity-40" style={{ color: '#9e9891' }}><Trash2 size={13} /></button>
                </div>
              );
            })}
          </div>
        </>}
      </div>
    </div>
  );
}

// ==========================================
// MORE HUB
// ==========================================
function More({ setMoreSection, confirm, resetData }) {
  const items = [
    { k: 'analysis', icon: Brain, title: 'Анализ и советы', sub: 'Скор, сценарии, чек-листы', color: '#047857', bg: '#ecfdf5' },
    { k: 'charts', icon: LineIcon, title: 'Графики', sub: 'Визуализация всех данных', color: '#4f46e5', bg: '#eef2ff' },
    { k: 'calculator', icon: Calculator, title: 'Калькулятор позиции', sub: 'Размер по риску — главный инструмент', color: '#047857', bg: '#ecfdf5' },
    { k: 'watchlist', icon: Eye, title: 'Watchlist', sub: 'Следимые тикеры и цели', color: '#0891b2', bg: '#ecfeff' },
    { k: 'journal', icon: NotebookPen, title: 'Дневник', sub: 'Настроение и заметки дня', color: '#8b5cf6', bg: '#f5f3ff' },
    { k: 'budget', icon: PiggyBank, title: 'Бюджет', sub: 'Лимиты по категориям', color: '#d97706', bg: '#fef3c7' },
    { k: 'investments', icon: TrendingUp, title: 'Инвестиции', sub: 'Портфель акций и ETF', color: '#0891b2', bg: '#ecfeff' },
    { k: 'capital', icon: Wallet, title: 'Капитал', sub: 'Активы и обязательства', color: '#1a1612', bg: '#f5f0e8' },
    { k: 'export', icon: Download, title: 'Экспорт / Импорт', sub: 'Резервная копия и CSV', color: '#8b5cf6', bg: '#f5f3ff' },
    { k: 'instructions', icon: BookOpen, title: 'Инструкция', sub: 'Как пользоваться', color: '#0891b2', bg: '#ecfeff' },
    { k: 'profile', icon: Briefcase, title: 'Профиль', sub: 'Имя, аватар', color: '#8b5cf6', bg: '#f5f3ff' },
    { k: 'settings', icon: Settings, title: 'Настройки', sub: 'Депозит, лимиты', color: '#f59e0b', bg: '#fffbeb' },
    { k: 'about', icon: Info, title: 'О приложении', sub: `Версия ${APP_VERSION}`, color: '#5a5550', bg: '#f5f0e8' },
  ];
  return (
    <div>
      <Header title="Ещё" />
      <div className="px-4 space-y-2 pb-32">
        {items.map(it => (
          <button key={it.k} onClick={() => setMoreSection(it.k)} className="w-full bg-white rounded-2xl p-3.5 border flex items-center gap-3 text-left" style={{ borderColor: '#ebe5da' }}>
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: it.bg }}><it.icon size={20} style={{ color: it.color }} /></div>
            <div className="flex-1 min-w-0"><div className="font-semibold text-sm">{it.title}</div><div className="text-xs mt-0.5 truncate" style={{ color: '#9e9891' }}>{it.sub}</div></div>
            <ChevronRight size={18} style={{ color: '#9e9891' }} />
          </button>
        ))}
        <button onClick={() => confirm({ title: 'Сбросить все данные?', message: 'Всё будет удалено и заменено демо.', confirmText: 'Сбросить', onConfirm: resetData })} className="w-full bg-white rounded-2xl p-3.5 border flex items-center gap-3 text-left mt-4" style={{ borderColor: '#fecdd3' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#fef2f2' }}><AlertTriangle size={20} style={{ color: '#b91c1c' }} /></div>
          <div className="flex-1"><div className="font-semibold text-sm" style={{ color: '#b91c1c' }}>Сбросить данные</div><div className="text-xs mt-0.5" style={{ color: '#9e9891' }}>Вернуть к демо</div></div>
        </button>
      </div>
    </div>
  );
}

// ==========================================
// POSITION CALCULATOR
// ==========================================
function PositionCalculator({ data, onBack }) {
  const [side, setSide] = useState('Long');
  const [entry, setEntry] = useState('');
  const [stop, setStop] = useState('');
  const [riskPct, setRiskPct] = useState((data.settings.riskPerTrade * 100).toString());
  const [deposit, setDeposit] = useState(data.settings.deposit.toString());
  const e = parseFloat(entry) || 0;
  const st = parseFloat(stop) || 0;
  const rp = parseFloat(riskPct) || 0;
  const dep = parseFloat(deposit) || 0;
  const risk$ = dep * (rp / 100);
  const perShare = Math.abs(e - st);
  const shares = perShare > 0 ? Math.floor(risk$ / perShare) : 0;
  const positionSize = shares * e;
  const stopOk = side === 'Long' ? st < e : st > e;
  const valid = e > 0 && st > 0 && rp > 0 && dep > 0;
  return (
    <div>
      <SubHeader title="Калькулятор позиции" subtitle="Сколько можно купить" onBack={onBack} />
      <div className="px-4 pb-32">
        <div className="bg-white rounded-3xl p-5 border mb-3" style={{ borderColor: '#ebe5da' }}>
          <div className="grid grid-cols-2 gap-2 mb-4 p-1 rounded-2xl border" style={{ borderColor: '#ebe5da' }}>
            <button onClick={() => setSide('Long')} className="py-2.5 rounded-xl font-medium text-sm" style={{ background: side === 'Long' ? '#047857' : 'transparent', color: side === 'Long' ? 'white' : '#5a5550' }}>Long</button>
            <button onClick={() => setSide('Short')} className="py-2.5 rounded-xl font-medium text-sm" style={{ background: side === 'Short' ? '#f43f5e' : 'transparent', color: side === 'Short' ? 'white' : '#5a5550' }}>Short</button>
          </div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <div className="text-[11px] font-semibold mb-1.5" style={{ color: '#5a5550' }}>ВХОД ($)</div>
              <input type="number" inputMode="decimal" step="0.01" value={entry} onChange={e => setEntry(e.target.value)} placeholder="250" autoFocus
                className="w-full bg-[#faf8f3] rounded-xl px-3 py-3 border focus:outline-none font-serif text-lg" style={{ borderColor: '#ebe5da' }} />
            </div>
            <div>
              <div className="text-[11px] font-semibold mb-1.5" style={{ color: '#5a5550' }}>СТОП ($)</div>
              <input type="number" inputMode="decimal" step="0.01" value={stop} onChange={e => setStop(e.target.value)} placeholder="248"
                className="w-full bg-[#faf8f3] rounded-xl px-3 py-3 border focus:outline-none font-serif text-lg" style={{ borderColor: '#ebe5da' }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-[11px] font-semibold mb-1.5" style={{ color: '#5a5550' }}>РИСК (%)</div>
              <input type="number" inputMode="decimal" step="0.01" value={riskPct} onChange={e => setRiskPct(e.target.value)}
                className="w-full bg-[#faf8f3] rounded-xl px-3 py-3 border focus:outline-none font-serif text-lg" style={{ borderColor: '#ebe5da' }} />
            </div>
            <div>
              <div className="text-[11px] font-semibold mb-1.5" style={{ color: '#5a5550' }}>ДЕПОЗИТ ($)</div>
              <input type="number" inputMode="decimal" value={deposit} onChange={e => setDeposit(e.target.value)}
                className="w-full bg-[#faf8f3] rounded-xl px-3 py-3 border focus:outline-none font-serif text-lg" style={{ borderColor: '#ebe5da' }} />
            </div>
          </div>
        </div>

        {valid && (
          <>
            {!stopOk && <div className="mb-3 p-3 rounded-xl text-[12px] flex gap-2 items-center" style={{ background: '#fef3c7', color: '#78350f' }}><AlertTriangle size={14} /><span>{side === 'Long' ? 'Для Long стоп должен быть НИЖЕ входа' : 'Для Short стоп должен быть ВЫШЕ входа'}</span></div>}
            <div className="rounded-3xl p-5 text-white mb-3" style={{ background: 'linear-gradient(135deg, #1a1612 0%, #3d3426 100%)' }}>
              <div className="text-[11px] tracking-wide" style={{ color: 'rgba(255,255,255,.6)' }}>РАЗМЕР ПОЗИЦИИ</div>
              <div className="font-serif mt-1" style={{ fontSize: '44px', letterSpacing: '-2px', lineHeight: 1 }}>{shares.toLocaleString()} <span className="text-lg" style={{ color: 'rgba(255,255,255,.5)' }}>шт</span></div>
              <div className="text-sm mt-2" style={{ color: 'rgba(255,255,255,.7)' }}>На сумму {fmtFull(positionSize)}</div>
              <div className="mt-4 pt-4 grid grid-cols-2 gap-3 border-t" style={{ borderColor: 'rgba(255,255,255,.1)' }}>
                <div><div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.5)' }}>РИСК ($)</div><div className="text-base font-semibold" style={{ color: '#fbbf24' }}>{fmt(risk$)}</div></div>
                <div><div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.5)' }}>НА АКЦИЮ</div><div className="text-base font-semibold">{fmt(perShare)}</div></div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
              <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>ТВОЙ ПЛАН</div>
              <div className="text-[13px] leading-relaxed" style={{ color: '#1a1612' }}>
                Купить <strong>{shares} шт</strong> по <strong>{fmt(e)}</strong>. Поставить стоп на <strong>{fmt(st)}</strong>. Если рынок пойдёт против тебя — потеряешь <strong style={{ color: '#b91c1c' }}>{fmt(risk$)}</strong> ({rp}% депозита). Это нормальный риск.
              </div>
            </div>
          </>
        )}

        <div className="bg-white rounded-2xl p-4 border mt-3" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>💡 КАК ЭТО РАБОТАЕТ</div>
          <div className="text-[12px] leading-relaxed" style={{ color: '#5a5550' }}>Калькулятор определяет сколько акций можно купить, чтобы при срабатывании стопа потерять ровно установленный % депозита. Правило №1 трейдинга: никогда не рисковать больше 1-2% на сделку.</div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// WATCHLIST
// ==========================================
function Watchlist({ data, save, onBack, onAdd, setEditing, confirm, showToast }) {
  const list = data.watchlist || [];
  const del = (w) => confirm({ title: 'Удалить из watchlist?', message: w.ticker, onConfirm: async () => { await save({ ...data, watchlist: list.filter(x => x.id !== w.id) }); showToast('Удалено'); } });
  return (
    <div>
      <SubHeader title="Watchlist" subtitle={`${list.length} тикеров`} onBack={onBack} right={<button onClick={onAdd} className="w-9 h-9 rounded-xl text-white flex items-center justify-center" style={{ background: '#1a1612' }}><Plus size={18} strokeWidth={2.5} /></button>} />
      <div className="px-4 pb-32">
        {list.length === 0 ? <EmptyState icon="👁" title="Пусто" message="Добавь тикеры которые отслеживаешь" actionLabel="Добавить" onAction={onAdd} /> : (
          <div className="space-y-2">
            {list.map(w => (
              <div key={w.id} className="bg-white rounded-2xl p-3.5 border relative" style={{ borderColor: '#ebe5da' }}>
                <button onClick={() => setEditing({ ...w, _kind: 'watch' })} className="w-full text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-serif font-bold" style={{ background: '#ecfeff', color: '#0891b2' }}>{w.ticker.slice(0, 2)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>{w.ticker}</div>
                      <div className="text-[11px] mt-0.5 truncate" style={{ color: '#9e9891' }}>{w.notes || '—'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ЦЕЛЬ</div>
                      <div className="font-serif text-base font-medium" style={{ color: '#0891b2', letterSpacing: '-0.3px' }}>{fmt(w.targetPrice)}</div>
                    </div>
                  </div>
                </button>
                <button onClick={() => del(w)} className="absolute top-2 right-2 p-1.5 opacity-40" style={{ color: '#9e9891' }}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// JOURNAL
// ==========================================
function Journal({ data, save, onBack, onAdd, setEditing, confirm, showToast }) {
  const list = [...(data.journal || [])].sort((a, b) => b.date.localeCompare(a.date));
  const del = (e) => confirm({ title: 'Удалить запись?', onConfirm: async () => { await save({ ...data, journal: list.filter(x => x.id !== e.id) }); showToast('Удалено'); } });
  const moodEntries = list.filter(e => e.mood);
  const moodCounts = {};
  moodEntries.forEach(e => { moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1; });
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
  return (
    <div>
      <SubHeader title="Дневник" subtitle={`${list.length} записей`} onBack={onBack} right={<button onClick={onAdd} className="w-9 h-9 rounded-xl text-white flex items-center justify-center" style={{ background: '#1a1612' }}><Plus size={18} strokeWidth={2.5} /></button>} />
      <div className="px-4 pb-32">
        {topMood && (
          <div className="bg-white rounded-2xl p-4 border mb-3" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>ЧАЩЕ ВСЕГО</div>
            <div className="flex items-center gap-3">
              <div className="text-4xl">{topMood[0]}</div>
              <div><div className="font-serif text-lg font-medium" style={{ letterSpacing: '-0.3px' }}>{MOODS.find(m => m.e === topMood[0])?.l || '—'}</div><div className="text-[11px]" style={{ color: '#9e9891' }}>{topMood[1]} {topMood[1] === 1 ? 'раз' : 'раза'} из {moodEntries.length}</div></div>
            </div>
          </div>
        )}
        {list.length === 0 ? <EmptyState icon="📓" title="Пусто" message="Начни записывать настроение и мысли" actionLabel="Добавить запись" onAction={onAdd} /> : (
          <div className="space-y-2">
            {list.map(e => (
              <div key={e.id} className="bg-white rounded-2xl p-4 border relative" style={{ borderColor: '#ebe5da' }}>
                <button onClick={() => setEditing({ ...e, _kind: 'journal' })} className="w-full text-left">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-3xl">{e.mood || '📝'}</div>
                    <div className="flex-1"><div className="text-[13px] font-semibold">{fmtDate(e.date)}</div><div className="text-[10px]" style={{ color: '#9e9891' }}>{MOODS.find(m => m.e === e.mood)?.l || '—'}</div></div>
                  </div>
                  {e.text && <div className="text-[13px] leading-relaxed" style={{ color: '#5a5550' }}>{e.text}</div>}
                </button>
                <button onClick={() => del(e)} className="absolute top-2 right-2 p-1.5 opacity-40" style={{ color: '#9e9891' }}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// CHARTS
// ==========================================
function Charts({ data, onBack }) {
  const monthly = useMemo(() => monthlyIE(data, 6), [data]);
  const nwH = useMemo(() => nwHistory(data), [data]);
  const eb = useMemo(() => expenseBreakdown(data), [data]);
  const cp = useMemo(() => cumPnl(data.trades), [data.trades]);
  const pbd = useMemo(() => pnlByDay(data.trades), [data.trades]);
  const savings = monthly.map(m => ({ value: m.savings, label: m.label }));
  const nwPts = nwH.map(h => ({ value: h.value, label: fmtMonth(h.month) }));
  return (
    <div>
      <SubHeader title="Графики" onBack={onBack} />
      <div className="px-4 pb-32 space-y-3">
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="flex justify-between items-baseline mb-2">
            <div><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>КАПИТАЛ · 12 МЕС</div><div className="font-serif text-2xl font-medium mt-0.5" style={{ letterSpacing: '-0.8px' }}>{fmtFull(nwPts[nwPts.length - 1]?.value || 0)}</div></div>
            {nwPts.length > 1 && (() => { const g = ((nwPts[nwPts.length - 1].value - nwPts[0].value) / nwPts[0].value) * 100; return <div className="px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background: g >= 0 ? '#ecfdf5' : '#fef2f2', color: g >= 0 ? '#047857' : '#b91c1c' }}>{g >= 0 ? '↑' : '↓'} {Math.abs(g).toFixed(1)}%</div>; })()}
          </div>
          <LineChart data={nwPts} height={80} color="#047857" />
        </div>
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="flex justify-between items-center mb-2"><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ДОХОДЫ vs РАСХОДЫ · 6 МЕС</div><div className="flex gap-3 text-[10px]"><div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{ background: '#047857' }} /><span>Д</span></div><div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{ background: '#b91c1c' }} /><span>Р</span></div></div></div>
          <DualBarChart data={monthly} height={140} />
        </div>
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>СБЕРЕЖЕНИЯ · МЕС</div>
          <BarChart data={savings} height={120} colorFn={(it) => it.value >= 0 ? '#047857' : '#b91c1c'} labelFn={(it) => it.label} />
        </div>
        {eb.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="flex justify-between items-baseline mb-3"><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>РАСХОДЫ ПО КАТЕГОРИЯМ</div><div className="text-[11px] font-serif">{fmtShort(eb.reduce((s, i) => s + i.amount, 0))}</div></div>
            <HBars items={eb} maxItems={8} />
          </div>
        )}
        {cp.length > 1 && (
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="flex justify-between items-baseline mb-2">
              <div><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ТРЕЙДИНГ · НАРАСТАЮЩИЙ P&L</div><div className="font-serif text-2xl font-medium mt-0.5" style={{ color: cp[cp.length - 1].value >= 0 ? '#047857' : '#b91c1c', letterSpacing: '-0.8px' }}>{cp[cp.length - 1].value >= 0 ? '+' : '−'}{fmt(Math.abs(cp[cp.length - 1].value))}</div></div>
              <div className="text-[11px]" style={{ color: '#9e9891' }}>{cp.length} сделок</div>
            </div>
            <LineChart data={cp} height={80} color={cp[cp.length - 1].value >= 0 ? '#047857' : '#b91c1c'} />
          </div>
        )}
        {pbd.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[11px] font-semibold tracking-wider mb-3" style={{ color: '#9e9891' }}>P&L ПО ДНЯМ НЕДЕЛИ</div>
            <BarChart data={pbd.map(d => ({ value: d.pnl, day: d.day }))} height={100} colorFn={(it) => it.value >= 0 ? '#047857' : '#b91c1c'} labelFn={(it) => it.day} />
            <div className="mt-2 text-[10px] text-center" style={{ color: '#9e9891' }}>Лучший день: <strong style={{ color: '#047857' }}>{pbd.reduce((a, b) => a.pnl > b.pnl ? a : b).day}</strong></div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// EXPORT / IMPORT (with CSV)
// ==========================================
function ExportImport({ data, save, onBack, showToast, confirm }) {
  const fileInput = useRef(null);
  const downloadFile = (content, filename, type = 'application/json') => {
    try {
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) { showToast('Ошибка', 'error'); }
  };
  const doExport = () => { const date = new Date().toISOString().split('T')[0]; downloadFile(JSON.stringify(data, null, 2), `finance-backup-${date}.json`); showToast('Скачано'); };
  const doExportCsv = () => {
    if (!data.trades?.length) { showToast('Нет сделок для экспорта', 'error'); return; }
    const date = new Date().toISOString().split('T')[0];
    downloadFile(tradesToCsv(data.trades), `trades-${date}.csv`, 'text/csv');
    showToast('CSV скачан');
  };
  const doImport = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!imported.transactions || !imported.goals || !imported.trades) { showToast('Файл повреждён', 'error'); return; }
        confirm({ title: 'Заменить все данные?', message: 'Действие необратимо.', confirmText: 'Загрузить', onConfirm: async () => { await save(imported); showToast('Данные загружены'); } });
      } catch (err) { showToast('Не удалось прочитать', 'error'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  return (
    <div>
      <SubHeader title="Экспорт и импорт" onBack={onBack} />
      <div className="px-4 pb-32 space-y-3">
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-3" style={{ color: '#9e9891' }}>ТВОИ ДАННЫЕ</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}><div className="text-[10px]" style={{ color: '#9e9891' }}>ОПЕРАЦИИ</div><div className="font-serif text-xl font-medium">{data.transactions?.length || 0}</div></div>
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}><div className="text-[10px]" style={{ color: '#9e9891' }}>СДЕЛКИ</div><div className="font-serif text-xl font-medium">{data.trades?.length || 0}</div></div>
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}><div className="text-[10px]" style={{ color: '#9e9891' }}>ЦЕЛИ</div><div className="font-serif text-xl font-medium">{data.goals?.length || 0}</div></div>
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}><div className="text-[10px]" style={{ color: '#9e9891' }}>WATCHLIST</div><div className="font-serif text-xl font-medium">{data.watchlist?.length || 0}</div></div>
          </div>
        </div>
        <button onClick={doExport} className="w-full bg-white rounded-2xl p-4 border flex items-center gap-3 text-left" style={{ borderColor: '#ebe5da' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#ecfdf5' }}><Download size={20} style={{ color: '#047857' }} /></div>
          <div className="flex-1"><div className="font-semibold text-sm">Резервная копия (JSON)</div><div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>Всё приложение в одном файле</div></div>
          <ChevronRight size={18} style={{ color: '#9e9891' }} />
        </button>
        <button onClick={doExportCsv} className="w-full bg-white rounded-2xl p-4 border flex items-center gap-3 text-left" style={{ borderColor: '#ebe5da' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#fef3c7' }}><FileDown size={20} style={{ color: '#d97706' }} /></div>
          <div className="flex-1"><div className="font-semibold text-sm">Сделки в CSV (Excel)</div><div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>Журнал трейдов для анализа</div></div>
          <ChevronRight size={18} style={{ color: '#9e9891' }} />
        </button>
        <button onClick={() => fileInput.current?.click()} className="w-full bg-white rounded-2xl p-4 border flex items-center gap-3 text-left" style={{ borderColor: '#ebe5da' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#eef2ff' }}><Upload size={20} style={{ color: '#4f46e5' }} /></div>
          <div className="flex-1"><div className="font-semibold text-sm">Загрузить из файла</div><div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>Восстановить из JSON-копии</div></div>
          <ChevronRight size={18} style={{ color: '#9e9891' }} />
        </button>
        <input ref={fileInput} type="file" accept=".json,application/json" onChange={doImport} style={{ display: 'none' }} />
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>💡 ВАЖНО</div>
          <div className="text-[12px] leading-relaxed" style={{ color: '#5a5550' }}>Все данные хранятся <strong>только в браузере твоего телефона</strong>. Делай резервную копию раз в месяц — сохрани в iCloud Drive или отправь себе на почту.</div>
        </div>
      </div>
    </div>
  );
}

function Analysis({ data, onBack }) {
  const hs = useMemo(() => healthScore(data), [data]);
  const sc = useMemo(() => scenarios(data), [data]);
  const setupS = useMemo(() => groupStats(data.trades, t => t.setup), [data.trades]);
  const mis = useMemo(() => mistakeStats(data.trades), [data.trades]);
  return (
    <div>
      <SubHeader title="Анализ и советы" onBack={onBack} />
      <div className="px-4 pb-32">
        <div className="rounded-3xl p-5 mb-3 border" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f5f0e8 100%)', borderColor: '#ebe5da' }}>
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 flex-shrink-0">
              <svg viewBox="0 0 96 96" className="w-24 h-24 -rotate-90"><circle cx="48" cy="48" r="42" fill="none" stroke="#f4efe5" strokeWidth="8" /><circle cx="48" cy="48" r="42" fill="none" stroke={hs.verdictColor} strokeWidth="8" strokeDasharray={`${(hs.total / 100) * 263.9} 263.9`} strokeLinecap="round" /></svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center"><div className="font-serif text-3xl font-semibold leading-none" style={{ color: hs.verdictColor }}>{hs.total}</div><div className="text-[9px] font-semibold tracking-wider mt-0.5" style={{ color: '#9e9891' }}>ИЗ 100</div></div>
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ЗДОРОВЬЕ ФИНАНСОВ</div>
              <div className="font-serif text-2xl mt-0.5 font-medium" style={{ color: hs.verdictColor, letterSpacing: '-0.8px' }}>{hs.verdict}</div>
            </div>
          </div>
          <div className="mt-4 space-y-2 pt-4 border-t" style={{ borderColor: '#ebe5da' }}>
            {hs.parts.map((p, i) => (
              <div key={i}>
                <div className="flex justify-between text-[12px] mb-1"><span>{p.label}</span><span className="text-[10px]" style={{ color: '#9e9891' }}>{p.hint} · <strong style={{ color: '#1a1612' }}>{p.value}/{p.max}</strong></span></div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#f4efe5' }}><div className="h-full rounded-full" style={{ width: `${(p.value / p.max) * 100}%`, background: hs.verdictColor }} /></div>
              </div>
            ))}
          </div>
        </div>
        {sc.length > 0 && <>
          <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#5a5550' }}>🇺🇸 КАК ДОЙТИ ДО ЦЕЛИ БЫСТРЕЕ</div>
          <div className="space-y-2 mb-4">{sc.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-3.5 border flex items-center gap-3" style={{ borderColor: '#ebe5da' }}>
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl" style={{ background: '#fef3c7' }}>{s.icon}</div>
              <div className="flex-1"><div className="font-semibold text-[13px]">{s.title}</div><div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>{fmt(Math.round(s.newContrib))}/мес · вместо {s.currentMonths} мес</div></div>
              <div className="text-right"><div className="font-serif text-lg font-medium" style={{ color: '#047857' }}>−{s.saved}</div><div className="text-[10px] font-semibold" style={{ color: '#047857' }}>МЕС</div></div>
            </div>
          ))}</div>
        </>}
        {setupS.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border mb-3" style={{ borderColor: '#ebe5da' }}>
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#047857' }}><Award size={13} /><span>ЛУЧШИЙ СЕТАП</span></div>
            <div className="flex items-baseline gap-2"><div className="font-serif text-2xl font-medium" style={{ letterSpacing: '-0.8px' }}>{setupS[0].name}</div><div className="text-[12px]" style={{ color: '#047857' }}>+{fmt(setupS[0].total)}</div></div>
            <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>{setupS[0].count} сделок · Win {(setupS[0].winRate * 100).toFixed(0)}% · {setupS[0].avgR.toFixed(2)}R</div>
          </div>
        )}
        {mis.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border mb-3" style={{ borderColor: '#fecdd3' }}>
            <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#b91c1c' }}>⚠️ ОШИБКИ — СКОЛЬКО СТОЯТ</div>
            <div className="space-y-2">{mis.slice(0, 3).map((m, i) => (<div key={i} className="flex justify-between text-[13px]"><span>{m.name} <span style={{ color: '#9e9891' }}>× {m.count}</span></span><span className="font-serif font-medium" style={{ color: '#b91c1c' }}>{fmt(Math.abs(m.totalLoss))}</span></div>))}</div>
          </div>
        )}
        <Checklist title="Утро" emoji="☀️" items={['Выспался','Проверил календарь','Просмотрел премаркет','Установил лимит','Настроение ровное']} />
        <Checklist title="Перед сделкой" emoji="🎯" items={['Сетап подтверждён','Стоп установлен','Риск ≤ 1%','R/R ≥ 2:1','Знаю где выход']} />
        <Checklist title="Вечер" emoji="🌙" items={['Записал сделки','Отметил ошибки','Оценка дисциплины','План на завтра','Закрыл торговлю']} />
      </div>
    </div>
  );
}
function Checklist({ title, emoji, items }) {
  const [c, setC] = useState({});
  return (
    <div className="bg-white rounded-2xl p-4 border mb-3" style={{ borderColor: '#ebe5da' }}>
      <div className="flex items-center gap-2 mb-3"><span className="text-lg">{emoji}</span><div className="font-serif text-base font-medium">{title}</div></div>
      <div className="space-y-2">{items.map((it, i) => (
        <button key={i} onClick={() => { haptic('light'); setC({ ...c, [i]: !c[i] }); }} className="flex items-center gap-2.5 w-full text-left">
          {c[i] ? <CheckCircle2 size={18} style={{ color: '#047857' }} /> : <Circle size={18} style={{ color: '#d1d5db' }} />}
          <span className="text-[13px]" style={{ color: c[i] ? '#9e9891' : '#1a1612', textDecoration: c[i] ? 'line-through' : 'none' }}>{it}</span>
        </button>
      ))}</div>
    </div>
  );
}

function Budget({ data, save, onBack, showToast, confirm }) {
  const usage = useMemo(() => budgetUsage(data), [data]);
  const [showAdd, setShowAdd] = useState(false);
  const [newCat, setNewCat] = useState('');
  const totalB = Object.values(data.budget || {}).reduce((s, v) => s + v, 0);
  const totalS = usage.reduce((s, u) => s + u.spent, 0);
  const pct = totalB > 0 ? totalS / totalB : 0;
  const del = (cat) => confirm({ title: 'Убрать лимит?', message: cat, confirmText: 'Убрать', onConfirm: async () => { const nb = { ...data.budget }; delete nb[cat]; await save({ ...data, budget: nb }); showToast('Убрано'); } });
  const upd = async (cat, val) => { const n = parseFloat(val) || 0; if (n <= 0) return; await save({ ...data, budget: { ...data.budget, [cat]: n } }); };
  const add = async () => { if (!newCat) { showToast('Выбери категорию', 'error'); return; } await save({ ...data, budget: { ...data.budget, [newCat]: 100 } }); showToast('Добавлено'); setNewCat(''); setShowAdd(false); };
  const avail = EXPENSE_CATS.filter(c => !data.budget?.[c]);
  return (
    <div>
      <SubHeader title="Бюджет" onBack={onBack} right={<button onClick={() => setShowAdd(true)} className="w-9 h-9 rounded-xl text-white flex items-center justify-center" style={{ background: '#1a1612' }}><Plus size={18} strokeWidth={2.5} /></button>} />
      <div className="px-4 pb-32">
        <div className="rounded-3xl p-5 text-white mb-3" style={{ background: 'linear-gradient(135deg, #d97706, #b45309)' }}>
          <div className="text-[11px]" style={{ color: 'rgba(255,255,255,.7)' }}>БЮДЖЕТ · МЕСЯЦ</div>
          <div className="font-serif mt-1" style={{ fontSize: '32px', letterSpacing: '-1.5px', lineHeight: 1 }}>{fmtFull(totalS)} <span style={{ color: 'rgba(255,255,255,.5)', fontSize: '20px' }}>/ {fmtFull(totalB)}</span></div>
          <div className="mt-3 h-2 rounded-full" style={{ background: 'rgba(255,255,255,.15)' }}><div className="h-full rounded-full" style={{ width: `${Math.min(100, pct * 100)}%`, background: pct > 1 ? '#dc2626' : pct > 0.8 ? '#fbbf24' : '#fff' }} /></div>
        </div>
        {usage.length === 0 ? <EmptyState icon="💰" title="Нет лимитов" /> : (
          <div className="space-y-2 mb-4">{usage.map(u => {
            const color = u.status === 'over' ? '#b91c1c' : u.status === 'warning' ? '#d97706' : '#047857';
            return (
              <div key={u.category} className="bg-white rounded-2xl p-3 border" style={{ borderColor: '#ebe5da' }}>
                <div className="flex justify-between items-center">
                  <div className="flex-1 min-w-0"><div className="text-[13px] font-medium truncate">{u.category}</div><div className="text-[11px]" style={{ color: '#9e9891' }}>{fmt(u.spent)} из {fmt(u.limit)}</div></div>
                  <div className="flex items-center gap-2"><div className="font-serif text-lg" style={{ color }}>{(u.pct * 100).toFixed(0)}%</div><input type="number" value={u.limit} onChange={(e) => upd(u.category, e.target.value)} className="w-14 text-right font-serif text-sm rounded px-1 py-0.5 border" style={{ borderColor: '#ebe5da', background: '#faf8f3' }} /><button onClick={() => del(u.category)} className="p-1" style={{ color: '#9e9891' }}><Trash2 size={14} /></button></div>
                </div>
                <div className="h-1 rounded-full mt-2" style={{ background: '#f4efe5' }}><div className="h-full rounded-full" style={{ width: `${Math.min(100, u.pct * 100)}%`, background: color }} /></div>
              </div>
            );
          })}</div>
        )}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-end" style={{ background: 'rgba(26,22,18,.5)' }} onClick={() => setShowAdd(false)}>
            <div className="w-full max-w-md mx-auto rounded-t-3xl p-5" style={{ background: '#faf8f3' }} onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-3"><div className="font-serif text-lg">Новая категория</div><button onClick={() => setShowAdd(false)}><X size={22} /></button></div>
              <select value={newCat} onChange={e => setNewCat(e.target.value)} className="w-full bg-white rounded-2xl px-4 py-3 border" style={{ borderColor: '#ebe5da' }}><option value="">Выберите...</option>{avail.map(c => <option key={c} value={c}>{c}</option>)}</select>
              <button onClick={add} className="w-full mt-4 text-white font-semibold py-3.5 rounded-2xl" style={{ background: '#1a1612' }}>Добавить с $100</button>
              <div className="h-8" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Investments({ data, save, onBack, onAdd, setEditing, confirm, showToast }) {
  const port = useMemo(() => portfolio(data), [data]);
  const totalV = port.reduce((s, p) => s + p.value, 0);
  const totalC = port.reduce((s, p) => s + p.cost, 0);
  const totalP = totalV - totalC;
  const totalPp = totalC > 0 ? totalP / totalC : 0;
  const del = (p) => confirm({ title: 'Удалить позицию?', message: p.ticker, onConfirm: async () => { await save({ ...data, investments: data.investments.filter(i => i.id !== p.id) }); showToast('Удалено'); } });
  return (
    <div>
      <SubHeader title="Инвестиции" onBack={onBack} right={<button onClick={onAdd} className="w-9 h-9 rounded-xl text-white flex items-center justify-center" style={{ background: '#1a1612' }}><Plus size={18} strokeWidth={2.5} /></button>} />
      <div className="px-4 pb-32">
        <div className="rounded-3xl p-5 text-white mb-3" style={{ background: 'linear-gradient(135deg, #0891b2, #0e7490)' }}>
          <div className="text-[11px]" style={{ color: 'rgba(255,255,255,.7)' }}>ПОРТФЕЛЬ</div>
          <div className="font-serif mt-1" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>{fmtFull(totalV)}</div>
          <div className="mt-3 backdrop-blur inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background: totalP >= 0 ? 'rgba(16,185,129,.25)' : 'rgba(239,68,68,.25)', color: totalP >= 0 ? '#6ee7b7' : '#fca5a5' }}>{totalP >= 0 ? '+' : '−'}{fmt(Math.abs(totalP))} ({(totalPp * 100).toFixed(1)}%)</div>
        </div>
        {port.length === 0 ? <EmptyState icon="📈" title="Нет позиций" actionLabel="Добавить" onAction={onAdd} /> : (
          <div className="space-y-2">{port.map(p => (
            <div key={p.id} className="bg-white rounded-2xl p-3.5 border relative" style={{ borderColor: '#ebe5da' }}>
              <button onClick={() => setEditing({ ...p, _kind: 'investment' })} className="w-full text-left">
                <div className="flex justify-between">
                  <div><div className="flex items-center gap-2"><div className="font-serif text-base font-medium">{p.ticker}</div><div className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ background: '#ecfeff', color: '#0891b2' }}>{p.type.toUpperCase()}</div></div><div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>{p.shares} шт × {fmt(p.currentPrice)}</div></div>
                  <div className="text-right"><div className="font-serif text-base font-medium">{fmtFull(p.value)}</div><div className="text-[11px] font-semibold" style={{ color: p.pnl >= 0 ? '#047857' : '#b91c1c' }}>{p.pnl >= 0 ? '+' : '−'}{fmt(Math.abs(p.pnl))}</div></div>
                </div>
              </button>
              <button onClick={() => del(p)} className="absolute top-2 right-2 p-1 opacity-40"><Trash2 size={13} /></button>
            </div>
          ))}</div>
        )}
      </div>
    </div>
  );
}

function Capital({ data, save, onBack }) {
  const nw = data.netWorth;
  const tA = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const tL = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  const upd = async (k, v) => await save({ ...data, netWorth: { ...nw, [k]: parseFloat(v) || 0 } });
  const assets = [['cash','Наличные','💵'],['bank','Банк','🏦'],['deposits','Депозиты','💰'],['brokerage','Брокерский','📈'],['crypto','Крипто','⚡'],['realEstate','Недвижимость','🏠'],['car','Авто','🚗'],['other','Прочее','💎']];
  const liabs = [['mortgage','Ипотека','🏠'],['carLoan','Автокредит','🚗'],['creditCards','Кредитки','💳'],['otherDebt','Прочие долги','📋']];
  return (
    <div>
      <SubHeader title="Капитал" onBack={onBack} />
      <div className="px-4 pb-32">
        <div className="rounded-3xl p-5 text-white mb-3" style={{ background: 'linear-gradient(135deg, #1a1612, #2d251d)' }}>
          <div className="text-xs" style={{ color: 'rgba(255,255,255,.6)' }}>Общий капитал</div>
          <div className="font-serif mt-1" style={{ fontSize: '44px', letterSpacing: '-2.5px', lineHeight: 1 }}>{fmtFull(tA - tL)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="rounded-2xl p-3.5 border" style={{ background: '#ecfdf5', borderColor: '#d1fae5' }}><div className="text-[11px] font-semibold" style={{ color: '#047857' }}>Активы</div><div className="font-serif text-2xl mt-1" style={{ color: '#064e3b' }}>{fmtFull(tA)}</div></div>
          <div className="rounded-2xl p-3.5 border" style={{ background: '#fff7ed', borderColor: '#fed7aa' }}><div className="text-[11px] font-semibold" style={{ color: '#ea580c' }}>Долги</div><div className="font-serif text-2xl mt-1" style={{ color: '#7c2d12' }}>{fmtFull(tL)}</div></div>
        </div>
        <div className="text-[13px] font-semibold mb-2">Активы</div>
        <div className="bg-white rounded-2xl border divide-y mb-4" style={{ borderColor: '#ebe5da' }}>{assets.map(([k, l, e]) => (<div key={k} className="flex items-center gap-3 px-3 py-2.5"><div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: '#f5f0e8' }}>{e}</div><div className="flex-1 text-[13px] font-medium">{l}</div><input type="number" value={nw[k] || ''} onChange={(e) => upd(k, e.target.value)} placeholder="0" className="w-24 font-serif text-right text-sm bg-transparent" /></div>))}</div>
        <div className="text-[13px] font-semibold mb-2">Обязательства</div>
        <div className="bg-white rounded-2xl border divide-y" style={{ borderColor: '#ebe5da' }}>{liabs.map(([k, l, e]) => (<div key={k} className="flex items-center gap-3 px-3 py-2.5"><div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: '#fef2f2' }}>{e}</div><div className="flex-1 text-[13px] font-medium">{l}</div><input type="number" value={nw[k] || ''} onChange={(e) => upd(k, e.target.value)} placeholder="0" className="w-24 font-serif text-right text-sm bg-transparent" style={{ color: '#b91c1c' }} /></div>))}</div>
      </div>
    </div>
  );
}

function TradeStatsScreen({ data, onBack }) {
  const s = useMemo(() => tradeStats(data.trades), [data.trades]);
  const bs = useMemo(() => groupStats(data.trades, t => t.setup), [data.trades]);
  const bss = useMemo(() => groupStats(data.trades, t => t.session), [data.trades]);
  const mis = useMemo(() => mistakeStats(data.trades), [data.trades]);
  const hm = useMemo(() => tradeHeatmapData(data.trades, 12), [data.trades]);
  const activeDays = hm.filter(d => d.count > 0).length;
  return (
    <div>
      <SubHeader title="Полная статистика" onBack={onBack} />
      <div className="px-4 pb-32 space-y-3">
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="flex justify-between items-center mb-3"><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>АКТИВНОСТЬ · 12 НЕДЕЛЬ</div><div className="text-[10px]" style={{ color: '#9e9891' }}>{activeDays} дней торговали</div></div>
          <Heatmap days={hm} weeks={12} />
          <div className="mt-3 flex items-center gap-2 text-[10px]" style={{ color: '#9e9891' }}>
            <span>Меньше</span>
            <div className="flex gap-0.5">
              <div className="w-3 h-3 rounded-sm" style={{ background: '#f4efe5' }} />
              <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(4,120,87,.3)' }} />
              <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(4,120,87,.6)' }} />
              <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(4,120,87,.95)' }} />
            </div>
            <span>Больше</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>WIN RATE</div><div className="font-serif text-3xl mt-1" style={{ color: '#047857' }}>{(s.winRate * 100).toFixed(0)}%</div><div className="text-[10px]" style={{ color: '#9e9891' }}>{data.trades.length} сделок</div></div>
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>PF</div><div className="font-serif text-3xl mt-1" style={{ color: s.pf >= 1.5 ? '#047857' : '#d97706' }}>{s.pf.toFixed(2)}</div><div className="text-[10px]" style={{ color: '#9e9891' }}>≥ 1.5</div></div>
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>AVG R</div><div className="font-serif text-3xl mt-1" style={{ color: s.avgR >= 1 ? '#047857' : '#d97706' }}>{s.avgR.toFixed(2)}</div></div>
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}><div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>P&L</div><div className="font-serif text-3xl mt-1" style={{ color: s.totalPnl >= 0 ? '#047857' : '#b91c1c' }}>{s.totalPnl >= 0 ? '+' : '−'}{fmt(Math.abs(s.totalPnl))}</div></div>
        </div>
        <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#5a5550' }}>ПО СЕТАПАМ</div>
        <div className="bg-white rounded-2xl border" style={{ borderColor: '#ebe5da' }}>{bs.map(x => (<div key={x.name} className="flex items-center gap-2 px-3 py-2.5 border-b last:border-0" style={{ borderColor: '#f4efe5' }}><div className="flex-1"><div className="text-[13px] font-medium">{x.name}</div><div className="text-[10px]" style={{ color: '#9e9891' }}>{x.count} сд · win {(x.winRate * 100).toFixed(0)}%</div></div><div className="font-serif font-medium" style={{ color: x.total >= 0 ? '#047857' : '#b91c1c' }}>{x.total >= 0 ? '+' : '−'}{fmt(Math.abs(x.total))}</div></div>))}</div>
        <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#5a5550' }}>ПО СЕССИЯМ</div>
        <div className="bg-white rounded-2xl border" style={{ borderColor: '#ebe5da' }}>{bss.map(x => (<div key={x.name} className="flex items-center gap-2 px-3 py-2.5 border-b last:border-0" style={{ borderColor: '#f4efe5' }}><div className="flex-1"><div className="text-[13px] font-medium">{x.name}</div><div className="text-[10px]" style={{ color: '#9e9891' }}>{x.count} · win {(x.winRate * 100).toFixed(0)}%</div></div><div className="font-serif font-medium" style={{ color: x.total >= 0 ? '#047857' : '#b91c1c' }}>{x.total >= 0 ? '+' : '−'}{fmt(Math.abs(x.total))}</div></div>))}</div>
        {mis.length > 0 && <>
          <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#5a5550' }}>ОШИБКИ</div>
          <div className="bg-white rounded-2xl border" style={{ borderColor: '#ebe5da' }}>{mis.map(m => (<div key={m.name} className="flex justify-between px-3 py-2.5 border-b last:border-0" style={{ borderColor: '#f4efe5' }}><div><div className="text-[13px] font-medium">{m.name}</div><div className="text-[10px]" style={{ color: '#9e9891' }}>{m.count} раз</div></div><div className="font-serif font-medium" style={{ color: '#b91c1c' }}>{fmt(m.totalLoss)}</div></div>))}</div>
        </>}
      </div>
    </div>
  );
}

function Instructions({ onBack }) {
  const items = [
    { i: '🏠', t: 'Главная', d: 'Обзор: цель, скор здоровья, доходы/расходы, streak.' },
    { i: '➕', t: 'Плавающая +', d: 'Быстрое добавление любой операции откуда угодно.' },
    { i: '💳', t: 'Операции', d: '16 доходов + 58 расходов с поиском.' },
    { i: '📈', t: 'Трейдинг', d: 'Журнал сделок. Win Rate, PF, heatmap по дням.' },
    { i: '🧮', t: 'Калькулятор', d: 'Размер позиции по риску — главный инструмент.' },
    { i: '👁', t: 'Watchlist', d: 'Следимые тикеры с целевыми ценами.' },
    { i: '📓', t: 'Дневник', d: 'Настроение и заметки о торговом дне.' },
    { i: '🧠', t: 'Анализ', d: 'Скор 0-100. Сценарии ускорения. Чек-листы.' },
    { i: '💰', t: 'Бюджет', d: 'Лимиты по категориям с цветовой индикацией.' },
    { i: '📊', t: 'Графики', d: 'Капитал 12 мес, P&L трейдинга, категории.' },
    { i: '📥', t: 'Экспорт', d: 'JSON-копия + CSV сделок для Excel.' },
  ];
  return (
    <div>
      <SubHeader title="Как пользоваться" onBack={onBack} />
      <div className="px-4 pb-32 space-y-3">
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="font-serif text-lg mb-2">Правила игры</div>
          <div className="text-[13px] leading-relaxed" style={{ color: '#5a5550' }}>Записывай операции каждый день. Следи за streak. Главная цель — <strong style={{ color: '#047857' }}>$100K и переезд в США</strong>.</div>
        </div>
        {items.map((s, i) => (<div key={i} className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}><div className="flex items-center gap-2 mb-2"><span className="text-xl">{s.i}</span><div className="font-serif text-base font-medium">{s.t}</div></div><div className="text-[13px] leading-relaxed" style={{ color: '#5a5550' }}>{s.d}</div></div>))}
      </div>
    </div>
  );
}

function Profile({ data, save, onBack, showToast }) {
  const [name, setName] = useState(data.user.name);
  const [initial, setInitial] = useState(data.user.initial);
  const s = async () => { await save({ ...data, user: { name: name || 'Я', initial: (initial || name[0] || 'Я').toUpperCase() } }); showToast('Сохранено'); onBack(); };
  return (
    <div>
      <SubHeader title="Профиль" onBack={onBack} />
      <div className="px-4 pb-32">
        <div className="bg-white rounded-2xl p-6 border text-center" style={{ borderColor: '#ebe5da' }}>
          <div className="w-20 h-20 mx-auto rounded-full text-white font-serif text-3xl font-bold flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #d97706, #047857)' }}>{initial || 'Я'}</div>
          <div className="mt-4 text-left"><label className="text-xs" style={{ color: '#5a5550' }}>Имя</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 rounded-xl px-3 py-2.5 border text-sm" style={{ borderColor: '#ebe5da', background: '#faf8f3' }} /></div>
          <div className="mt-3 text-left"><label className="text-xs" style={{ color: '#5a5550' }}>Инициал</label><input type="text" maxLength={1} value={initial} onChange={(e) => setInitial(e.target.value.toUpperCase())} className="w-full mt-1 rounded-xl px-3 py-2.5 border text-sm font-serif" style={{ borderColor: '#ebe5da', background: '#faf8f3' }} /></div>
          <button onClick={s} className="w-full mt-5 text-white font-semibold py-3 rounded-xl" style={{ background: '#1a1612' }}>Сохранить</button>
        </div>
      </div>
    </div>
  );
}

function SettingsScreen({ data, save, onBack }) {
  const s = data.settings;
  const u = async (k, v) => await save({ ...data, settings: { ...s, [k]: parseFloat(v) || 0 } });
  return (
    <div>
      <SubHeader title="Настройки" onBack={onBack} />
      <div className="px-4 pb-32">
        <div className="bg-white rounded-2xl border divide-y" style={{ borderColor: '#ebe5da' }}>
          {[['deposit','Депозит трейдинга','$'],['riskPerTrade','Риск на сделку (0.01 = 1%)',''],['dailyLossLimit','Дневной лимит (0.03 = 3%)',''],['emergencyMonths','Подушка в мес','мес']].map(([k, l, un]) => (
            <div key={k} className="flex items-center gap-3 px-4 py-3"><div className="flex-1 text-sm">{l}</div><input type="number" step="0.01" value={s[k] ?? ''} onChange={(e) => u(k, e.target.value)} className="w-28 font-serif text-right text-sm font-medium bg-transparent" />{un && <span className="text-xs" style={{ color: '#9e9891' }}>{un}</span>}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function About({ onBack }) {
  return (
    <div>
      <SubHeader title="О приложении" onBack={onBack} />
      <div className="px-4 pb-32 space-y-3">
        <div className="bg-white rounded-3xl p-6 border text-center" style={{ borderColor: '#ebe5da' }}>
          <div className="w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-4xl shadow-lg" style={{ background: 'linear-gradient(135deg, #047857, #d97706)' }}>💎</div>
          <div className="font-serif text-2xl mt-3">Финансы</div>
          <div className="text-xs" style={{ color: '#9e9891' }}>Версия {APP_VERSION}</div>
          <div className="mt-4 text-[13px]" style={{ color: '#5a5550' }}>Персональная финансовая система для дей-трейдера. Цель: $100K и переезд в США.</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>🔐 ПРИВАТНОСТЬ</div>
          <div className="text-[12px]" style={{ color: '#5a5550' }}>Все данные только на твоём телефоне. Никакие серверы их не видят.</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="font-serif italic text-sm" style={{ color: '#5a5550' }}>«Лучший дизайн — тот, что становится невидимым»</div>
          <div className="text-[11px] mt-2 font-semibold tracking-wider" style={{ color: '#9e9891' }}>— DIETER RAMS —</div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MODALS
// ==========================================
const ModalShell = ({ title, onClose, onSubmit, submitText = 'Добавить', children }) => (
  <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(26,22,18,.55)' }} onClick={onClose}>
    <div className="w-full max-w-md rounded-t-3xl max-h-[92vh] overflow-y-auto" style={{ background: '#faf8f3' }} onClick={e => e.stopPropagation()}>
      <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 border-b" style={{ background: '#faf8f3', borderColor: '#ebe5da' }}>
        <button onClick={() => { haptic('light'); onClose(); }} style={{ color: '#5a5550' }} className="p-2 -ml-2"><X size={22} /></button>
        <div className="font-serif text-base font-medium">{title}</div>
        <button onClick={() => { haptic('light'); onSubmit(); }} className="p-2 -mr-2" style={{ color: '#047857' }}><Check size={22} strokeWidth={2.5} /></button>
      </div>
      <div className="px-5 py-4">
        {children}
        <button onClick={() => { haptic('medium'); onSubmit(); }} className="w-full mt-4 text-white font-semibold py-3.5 rounded-2xl" style={{ background: '#1a1612' }}>{submitText}</button>
        <div className="h-8" />
      </div>
    </div>
  </div>
);
const Field = ({ label, children }) => (
  <div className="mb-3"><div className="text-[11px] font-semibold mb-1.5 ml-1 tracking-wider" style={{ color: '#5a5550' }}>{label.toUpperCase()}</div>{children}</div>
);
const inputStyle = { width: '100%', background: 'white', border: '1px solid #ebe5da', borderRadius: '14px', padding: '14px 16px', fontSize: '14px', outline: 'none', fontFamily: 'Inter, sans-serif', color: '#1a1612' };

function TxModal({ data, save, onClose, editing, defaultType, showToast }) {
  const ed = editing;
  const [type, setType] = useState(ed?.type || defaultType || 'expense');
  const [date, setDate] = useState(ed?.date || today());
  const [category, setCategory] = useState(ed?.category || '');
  const [amount, setAmount] = useState(ed?.amount?.toString() || '');
  const [description, setDescription] = useState(ed?.description || '');
  const cats = type === 'income' ? INCOME_CATS : EXPENSE_CATS;
  const submit = async () => {
    if (!amount || !category) { showToast('Укажи сумму и категорию', 'error'); return; }
    const tx = { id: ed?.id || Date.now(), type, date, category, amount: parseFloat(amount), description };
    await save({ ...data, transactions: ed ? data.transactions.map(t => t.id === ed.id ? tx : t) : [...data.transactions, tx] });
    showToast(ed ? 'Обновлено' : 'Добавлено'); onClose();
  };
  return (
    <ModalShell title={ed ? 'Редактировать' : 'Новая операция'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Добавить'}>
      <div className="grid grid-cols-2 gap-2 mb-4 p-1 rounded-2xl border" style={{ borderColor: '#ebe5da', background: 'white' }}>
        <button onClick={() => setType('income')} className="py-2.5 rounded-xl font-medium text-sm" style={{ background: type === 'income' ? '#047857' : 'transparent', color: type === 'income' ? 'white' : '#5a5550' }}>Доход</button>
        <button onClick={() => setType('expense')} className="py-2.5 rounded-xl font-medium text-sm" style={{ background: type === 'expense' ? '#1a1612' : 'transparent', color: type === 'expense' ? 'white' : '#5a5550' }}>Расход</button>
      </div>
      <Field label="Сумма"><input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" autoFocus className="w-full bg-white rounded-2xl px-4 py-3 border font-serif" style={{ borderColor: '#ebe5da', fontSize: '32px', letterSpacing: '-1px' }} /></Field>
      <Field label="Категория"><select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}><option value="">Выберите...</option>{cats.map(c => <option key={c} value={c}>{c}</option>)}</select></Field>
      <Field label="Описание"><input type="text" value={description} onChange={e => setDescription(e.target.value)} style={inputStyle} /></Field>
      <Field label="Дата"><input type="date" value={date} onChange={e => setDate(e.target.value)} style={inputStyle} /></Field>
    </ModalShell>
  );
}

function TradeModal({ data, save, onClose, editing, showToast }) {
  const ed = editing;
  const [t, setT] = useState(ed ? { ...ed, entry: ed.entry.toString(), stop: ed.stop.toString(), tp: ed.tp.toString(), exit: ed.exit.toString(), qty: ed.qty.toString(), commission: (ed.commission || 0).toString() } : { date: today(), entryTime: '', exitTime: '', ticker: '', setup: SETUPS[0], session: SESSIONS[1], side: 'Long', entry: '', stop: '', tp: '', exit: '', qty: '', commission: '', discipline: 4, mistake: '—', notes: '' });
  const upd = (k, v) => setT({ ...t, [k]: v });
  const submit = async () => {
    if (!t.ticker || !t.entry || !t.exit || !t.qty) { showToast('Заполни поля', 'error'); return; }
    const tr = { id: ed?.id || Date.now(), ...t, entry: parseFloat(t.entry), stop: parseFloat(t.stop) || 0, tp: parseFloat(t.tp) || 0, exit: parseFloat(t.exit), qty: parseFloat(t.qty), commission: parseFloat(t.commission) || 0, discipline: parseInt(t.discipline) || 3 };
    await save({ ...data, trades: ed ? data.trades.map(x => x.id === ed.id ? tr : x) : [...data.trades, tr] });
    showToast(ed ? 'Обновлено' : 'Добавлено'); onClose();
  };
  return (
    <ModalShell title={ed ? 'Редактировать сделку' : 'Новая сделка'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Добавить'}>
      <div className="grid grid-cols-2 gap-2 mb-3 p-1 rounded-2xl border" style={{ borderColor: '#ebe5da', background: 'white' }}>
        <button onClick={() => upd('side', 'Long')} className="py-2.5 rounded-xl font-medium text-sm" style={{ background: t.side === 'Long' ? '#047857' : 'transparent', color: t.side === 'Long' ? 'white' : '#5a5550' }}>Long</button>
        <button onClick={() => upd('side', 'Short')} className="py-2.5 rounded-xl font-medium text-sm" style={{ background: t.side === 'Short' ? '#f43f5e' : 'transparent', color: t.side === 'Short' ? 'white' : '#5a5550' }}>Short</button>
      </div>
      <Field label="Тикер"><input type="text" value={t.ticker} onChange={e => upd('ticker', e.target.value.toUpperCase())} autoFocus placeholder="AAPL" className="w-full bg-white rounded-2xl px-4 py-3 border font-serif" style={{ borderColor: '#ebe5da', fontSize: '22px', fontWeight: 500 }} /></Field>
      <Field label="Дата"><input type="date" value={t.date} onChange={e => upd('date', e.target.value)} style={inputStyle} /></Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Сетап"><select value={t.setup} onChange={e => upd('setup', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>{SETUPS.map(x => <option key={x} value={x}>{x}</option>)}</select></Field>
        <Field label="Сессия"><select value={t.session} onChange={e => upd('session', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>{SESSIONS.map(x => <option key={x} value={x}>{x}</option>)}</select></Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Вход"><input type="number" inputMode="decimal" step="0.01" value={t.entry} onChange={e => upd('entry', e.target.value)} style={inputStyle} /></Field>
        <Field label="Выход"><input type="number" inputMode="decimal" step="0.01" value={t.exit} onChange={e => upd('exit', e.target.value)} style={inputStyle} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Стоп"><input type="number" inputMode="decimal" step="0.01" value={t.stop} onChange={e => upd('stop', e.target.value)} style={inputStyle} /></Field>
        <Field label="Take Profit"><input type="number" inputMode="decimal" step="0.01" value={t.tp} onChange={e => upd('tp', e.target.value)} style={inputStyle} /></Field>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Кол-во"><input type="number" inputMode="decimal" value={t.qty} onChange={e => upd('qty', e.target.value)} style={inputStyle} /></Field>
        <Field label="Комисс."><input type="number" inputMode="decimal" step="0.01" value={t.commission} onChange={e => upd('commission', e.target.value)} style={inputStyle} /></Field>
        <Field label="Дисц."><select value={t.discipline} onChange={e => upd('discipline', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>{[1,2,3,4,5].map(x => <option key={x} value={x}>{x}/5</option>)}</select></Field>
      </div>
      <Field label="Ошибка"><select value={t.mistake} onChange={e => upd('mistake', e.target.value)} style={inputStyle}>{MISTAKES.map(x => <option key={x} value={x}>{x}</option>)}</select></Field>
      <Field label="Заметки"><input type="text" value={t.notes} onChange={e => upd('notes', e.target.value)} style={inputStyle} /></Field>
    </ModalShell>
  );
}

function GoalModal({ data, save, onClose, editing, showToast }) {
  const ed = editing;
  const [f, setF] = useState(ed ? { ...ed, target: ed.target.toString(), saved: ed.saved.toString(), monthlyContrib: ed.monthlyContrib.toString() } : { name: '', icon: '🎯', target: '', saved: '0', monthlyContrib: '', deadline: '', notes: '' });
  const upd = (k, v) => setF({ ...f, [k]: v });
  const submit = async () => {
    if (!f.name || !f.target || !f.monthlyContrib) { showToast('Заполни поля', 'error'); return; }
    const maxPri = data.goals.reduce((m, g) => Math.max(m, g.priority), 0);
    const g = { id: ed?.id || Date.now(), name: f.name, icon: f.icon, target: parseFloat(f.target), saved: parseFloat(f.saved) || 0, monthlyContrib: parseFloat(f.monthlyContrib), priority: ed?.priority || maxPri + 1, deadline: f.deadline || '', notes: f.notes || '' };
    await save({ ...data, goals: ed ? data.goals.map(x => x.id === ed.id ? g : x) : [...data.goals, g] });
    showToast(ed ? 'Обновлено' : 'Создано'); onClose();
  };
  return (
    <ModalShell title={ed ? 'Редактировать цель' : 'Новая цель'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Создать'}>
      <Field label="Иконка"><div className="grid grid-cols-10 gap-1.5 p-2 bg-white rounded-2xl border" style={{ borderColor: '#ebe5da' }}>{GOAL_ICONS.map(ic => <button key={ic} onClick={() => upd('icon', ic)} className="aspect-square rounded-xl flex items-center justify-center text-xl" style={{ background: f.icon === ic ? '#1a1612' : 'transparent' }}>{ic}</button>)}</div></Field>
      <Field label="Название"><input type="text" value={f.name} onChange={e => upd('name', e.target.value)} style={inputStyle} autoFocus /></Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Сумма цели"><input type="number" value={f.target} onChange={e => upd('target', e.target.value)} style={inputStyle} /></Field>
        <Field label="Накоплено"><input type="number" value={f.saved} onChange={e => upd('saved', e.target.value)} style={inputStyle} /></Field>
      </div>
      <Field label="Взнос в месяц"><input type="number" value={f.monthlyContrib} onChange={e => upd('monthlyContrib', e.target.value)} style={inputStyle} /></Field>
    </ModalShell>
  );
}

function AddToGoalModal({ data, save, onClose, goalId, showToast }) {
  const goal = data.goals.find(g => g.id === goalId);
  const [amount, setAmount] = useState('');
  if (!goal) return null;
  const submit = async () => {
    const n = parseFloat(amount);
    if (!n) { showToast('Введи сумму', 'error'); return; }
    await save({ ...data, goals: data.goals.map(g => g.id === goalId ? { ...g, saved: g.saved + n } : g) });
    showToast(`К «${goal.name}»`); onClose();
  };
  return (
    <ModalShell title={`${goal.icon} ${goal.name}`} onClose={onClose} onSubmit={submit}>
      <Field label="Сколько добавить"><input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} autoFocus placeholder="0" className="w-full bg-white rounded-2xl px-4 py-3 border font-serif" style={{ borderColor: '#ebe5da', fontSize: '36px', letterSpacing: '-1.5px' }} /></Field>
      <div className="grid grid-cols-4 gap-1.5 mb-3">{[100, 500, 1000, 2000].map(n => <button key={n} onClick={() => setAmount(n.toString())} className="py-2 rounded-xl text-sm font-medium bg-white border" style={{ borderColor: '#ebe5da' }}>+${n}</button>)}</div>
      <div className="bg-white rounded-xl p-3 border" style={{ borderColor: '#ebe5da' }}>
        <div className="flex justify-between text-xs" style={{ color: '#5a5550' }}><span>Сейчас</span><span className="font-serif">{fmt(goal.saved)}</span></div>
        <div className="flex justify-between text-xs mt-1"><span>Цель</span><span className="font-serif">{fmt(goal.target)}</span></div>
        <div className="flex justify-between text-xs mt-1"><span>Осталось</span><span className="font-serif" style={{ color: '#047857' }}>{fmt(goal.target - goal.saved)}</span></div>
      </div>
    </ModalShell>
  );
}

function InvestmentModal({ data, save, onClose, editing, showToast }) {
  const ed = editing;
  const [f, setF] = useState({ ticker: ed?.ticker || '', type: ed?.type || 'Акции', shares: ed?.shares?.toString() || '', avgPrice: ed?.avgPrice?.toString() || '', currentPrice: ed?.currentPrice?.toString() || '', notes: ed?.notes || '' });
  const upd = (k, v) => setF({ ...f, [k]: v });
  const submit = async () => {
    if (!f.ticker || !f.shares || !f.avgPrice || !f.currentPrice) { showToast('Заполни все', 'error'); return; }
    const inv = { id: ed?.id || Date.now(), ticker: f.ticker.toUpperCase(), type: f.type, shares: parseFloat(f.shares), avgPrice: parseFloat(f.avgPrice), currentPrice: parseFloat(f.currentPrice), notes: f.notes };
    await save({ ...data, investments: ed ? data.investments.map(i => i.id === ed.id ? inv : i) : [...(data.investments || []), inv] });
    showToast(ed ? 'Обновлено' : 'Добавлено'); onClose();
  };
  return (
    <ModalShell title={ed ? 'Редактировать' : 'Новая инвестиция'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Добавить'}>
      <Field label="Тикер"><input type="text" value={f.ticker} onChange={e => upd('ticker', e.target.value.toUpperCase())} autoFocus placeholder="AAPL" className="w-full bg-white rounded-2xl px-4 py-3 border font-serif" style={{ borderColor: '#ebe5da', fontSize: '22px', fontWeight: 500 }} /></Field>
      <Field label="Тип"><select value={f.type} onChange={e => upd('type', e.target.value)} style={inputStyle}>{INV_TYPES.map(x => <option key={x} value={x}>{x}</option>)}</select></Field>
      <Field label="Количество"><input type="number" step="0.0001" value={f.shares} onChange={e => upd('shares', e.target.value)} style={inputStyle} /></Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Средняя цена"><input type="number" step="0.01" value={f.avgPrice} onChange={e => upd('avgPrice', e.target.value)} style={inputStyle} /></Field>
        <Field label="Текущая"><input type="number" step="0.01" value={f.currentPrice} onChange={e => upd('currentPrice', e.target.value)} style={inputStyle} /></Field>
      </div>
      <Field label="Заметки"><input type="text" value={f.notes} onChange={e => upd('notes', e.target.value)} style={inputStyle} /></Field>
    </ModalShell>
  );
}

function WatchlistModal({ data, save, onClose, editing, showToast }) {
  const ed = editing;
  const [f, setF] = useState({ ticker: ed?.ticker || '', targetPrice: ed?.targetPrice?.toString() || '', notes: ed?.notes || '' });
  const upd = (k, v) => setF({ ...f, [k]: v });
  const submit = async () => {
    if (!f.ticker) { showToast('Укажи тикер', 'error'); return; }
    const w = { id: ed?.id || Date.now(), ticker: f.ticker.toUpperCase(), targetPrice: parseFloat(f.targetPrice) || 0, notes: f.notes };
    const list = data.watchlist || [];
    await save({ ...data, watchlist: ed ? list.map(x => x.id === ed.id ? w : x) : [...list, w] });
    showToast(ed ? 'Обновлено' : 'Добавлено'); onClose();
  };
  return (
    <ModalShell title={ed ? 'Редактировать' : 'Новый тикер'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Добавить'}>
      <Field label="Тикер"><input type="text" value={f.ticker} onChange={e => upd('ticker', e.target.value.toUpperCase())} autoFocus placeholder="TSLA" className="w-full bg-white rounded-2xl px-4 py-3 border font-serif" style={{ borderColor: '#ebe5da', fontSize: '22px', fontWeight: 500 }} /></Field>
      <Field label="Целевая цена ($)"><input type="number" step="0.01" value={f.targetPrice} onChange={e => upd('targetPrice', e.target.value)} placeholder="260" style={inputStyle} /></Field>
      <Field label="Заметка"><input type="text" value={f.notes} onChange={e => upd('notes', e.target.value)} placeholder="Ждём пробой..." style={inputStyle} /></Field>
    </ModalShell>
  );
}

function JournalModal({ data, save, onClose, editing, showToast }) {
  const ed = editing;
  const [f, setF] = useState({ date: ed?.date || today(), mood: ed?.mood || '😊', text: ed?.text || '' });
  const submit = async () => {
    const e = { id: ed?.id || Date.now(), ...f };
    const list = data.journal || [];
    await save({ ...data, journal: ed ? list.map(x => x.id === ed.id ? e : x) : [...list, e] });
    showToast(ed ? 'Обновлено' : 'Записано'); onClose();
  };
  return (
    <ModalShell title={ed ? 'Редактировать' : 'Запись дня'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Записать'}>
      <Field label="Дата"><input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} style={inputStyle} /></Field>
      <Field label="Настроение">
        <div className="grid grid-cols-6 gap-2 p-2 bg-white rounded-2xl border" style={{ borderColor: '#ebe5da' }}>
          {MOODS.map(m => <button key={m.e} onClick={() => { haptic('light'); setF({ ...f, mood: m.e }); }} className="aspect-square rounded-xl flex flex-col items-center justify-center" style={{ background: f.mood === m.e ? '#1a1612' : 'transparent' }}><span className="text-2xl">{m.e}</span><span className="text-[8px] mt-0.5" style={{ color: f.mood === m.e ? 'rgba(255,255,255,.8)' : '#9e9891' }}>{m.l}</span></button>)}
        </div>
      </Field>
      <Field label="Что произошло">
        <textarea value={f.text} onChange={e => setF({ ...f, text: e.target.value })} rows="4" placeholder="Что сработало? Что было сложно? Что сегодня узнал?"
          className="w-full bg-white rounded-2xl px-4 py-3 border focus:outline-none text-sm" style={{ borderColor: '#ebe5da', fontFamily: 'Inter' }} />
      </Field>
    </ModalShell>
  );
}
