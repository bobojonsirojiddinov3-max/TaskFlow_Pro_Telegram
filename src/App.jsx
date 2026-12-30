import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Edit3,
  ListTodo,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Trash2,
  User
} from 'lucide-react';
import { getTelegramUser, initTelegramWebApp, triggerHaptic } from './telegram.js';

const STORAGE_KEY = 'taskflow_pro_tasks_v1';

const DEFAULT_TASKS = [
  {
    id: '1',
    title: 'Лоиҳаи Telegram Mini App-ро ба GitHub бор кунед',
    category: 'Кор',
    priority: 'high',
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Дар Netlify сайт-ро deploy карда, HTTPS URL гиред',
    category: 'Барномасозӣ',
    priority: 'medium',
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Боти Telegram-ро бо тугмаи WebApp санҷед',
    category: 'Шахсӣ',
    priority: 'low',
    completed: true,
    createdAt: new Date().toISOString()
  }
];

const PRIORITY_LABELS = {
  high: 'Муҳим',
  medium: 'Миёна',
  low: 'Оддӣ'
};

export default function App() {
  const [tgApp, setTgApp] = useState(null);
  const [user, setUser] = useState(() => getTelegramUser());
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Кор');
  const [priority, setPriority] = useState('medium');
  const [editingId, setEditingId] = useState(null);

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  // Focus Timer (25 minutes)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    const app = initTelegramWebApp();
    setTgApp(app);
    setUser(getTelegramUser());
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('Storage error:', err);
    }
  }, [tasks]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          triggerHaptic('success');
          showToast('Вақти тамаркуз ба анҷом расид!');
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, pending, percent };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && !task.completed) ||
        (filter === 'completed' && task.completed) ||
        (filter === 'high' && task.priority === 'high');

      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.category.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    if (editingId) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, title: trimmed, category, priority } : item
        )
      );
      setEditingId(null);
      triggerHaptic('success');
      showToast('Вазифа навсозӣ шуд');
    } else {
      const newTask = {
        id: String(Date.now()),
        title: trimmed,
        category,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
      };
      setTasks((prev) => [newTask, ...prev]);
      triggerHaptic('medium');
      showToast('Вазифаи нав илова шуд');
    }

    setTitle('');
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = !item.completed;
          triggerHaptic(next ? 'success' : 'light');
          return { ...item, completed: next };
        }
        return item;
      })
    );
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setCategory(task.category);
    setPriority(task.priority);
    triggerHaptic('selection');
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setTitle('');
    }
    triggerHaptic('warning');
    showToast('Вазифа нест карда шуд');
  };

  const sendSummaryToBot = () => {
    const summaryPayload = {
      type: 'task_summary',
      user: user.firstName,
      total: stats.total,
      completed: stats.completed,
      pending: stats.pending,
      tasks: tasks.slice(0, 10).map((t) => ({
        title: t.title,
        completed: t.completed,
        priority: t.priority
      }))
    };

    if (tgApp && typeof tgApp.sendData === 'function') {
      try {
        tgApp.sendData(JSON.stringify(summaryPayload));
        triggerHaptic('success');
        return;
      } catch (e) {
        console.warn('sendData fallback:', e);
      }
    }

    const textReport = `📊 Ҳисоботи TaskFlow Pro:\nҲамагӣ: ${stats.total}\nИҷрошуда: ${stats.completed}\nБоқимонда: ${stats.pending}`;
    navigator.clipboard?.writeText(textReport);
    triggerHaptic('success');
    showToast('Ҳисобот ба буфер нусхабардорӣ шуд!');
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="app-shell">
      {toast && <div className="toast">{toast}</div>}

      <header className="top-header">
        <div className="user-info">
          <div className="avatar">
            {user.photoUrl ? (
              <img src={user.photoUrl} alt={user.firstName} />
            ) : (
              user.firstName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="user-meta">
            <h1>Салом, {user.firstName}!</h1>
            <p>{user.username ? `@${user.username}` : 'TaskFlow Pro Workspace'}</p>
          </div>
        </div>
        <span className="badge-tg">
          <Sparkles size={13} />
          {tgApp ? 'Telegram Live' : 'Web Mode'}
        </span>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Ҳамагӣ</span>
          <span className="stat-value">{stats.total}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Фаъол</span>
          <span className="stat-value accent">{stats.pending}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Иҷрошуда</span>
          <span className="stat-value success">{stats.completed}</span>
        </div>
      </section>

      <section className="progress-card">
        <div className="progress-head">
          <span>Пешрафти имрӯза</span>
          <strong>{stats.percent}%</strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
        </div>
      </section>

      {activeTab === 'tasks' && (
        <>
          <form className="composer-card" onSubmit={handleSubmit}>
            <div className="input-row">
              <input
                type="text"
                className="text-input"
                placeholder="Вазифаи нав нависед..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="controls-row">
              <select
                className="select-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Кор">Кор</option>
                <option value="Барномасозӣ">Барномасозӣ</option>
                <option value="Шахсӣ">Шахсӣ</option>
                <option value="Омӯзиш">Омӯзиш</option>
              </select>

              <select
                className="select-input"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="high">Муҳим</option>
                <option value="medium">Миёна</option>
                <option value="low">Оддӣ</option>
              </select>

              <button type="submit" className="btn-primary" disabled={!title.trim()}>
                <Plus size={18} />
                {editingId ? 'Сабт' : 'Илова'}
              </button>
            </div>
          </form>

          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                placeholder="Ҷустуҷӯи вазифаҳо..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-pills">
              {[
                { id: 'all', label: 'Ҳама' },
                { id: 'active', label: 'Фаъол' },
                { id: 'completed', label: 'Иҷрошуда' },
                { id: 'high', label: 'Муҳим' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`pill ${filter === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setFilter(item.id);
                    triggerHaptic('selection');
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <p>Ягон вазифа ёфт нашуд. Вазифаи нав илова кунед!</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <article
                  key={task.id}
                  className={`task-item ${task.completed ? 'completed' : ''}`}
                >
                  <div className="task-left">
                    <button
                      type="button"
                      className={`check-btn ${task.completed ? 'checked' : ''}`}
                      onClick={() => toggleTask(task.id)}
                      aria-label="Иҷро шуд"
                    >
                      {task.completed && <Check size={15} strokeWidth={3} />}
                    </button>
                    <div className="task-content">
                      <span className="task-title">{task.title}</span>
                      <div className="task-tags">
                        <span className="tag">{task.category}</span>
                        <span className={`tag ${task.priority}`}>
                          {PRIORITY_LABELS[task.priority]}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => startEdit(task)}
                      aria-label="Таҳрир"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Нест кардан"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      )}

      {activeTab === 'focus' && (
        <section className="timer-card">
          <div className="timer-ring">
            <span className="timer-digits">{formatTimer(secondsLeft)}</span>
            <span className="timer-sub">Pomodoro Focus</span>
          </div>
          <div className="timer-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setTimerRunning((prev) => !prev);
                triggerHaptic('medium');
              }}
            >
              {timerRunning ? <Pause size={17} /> : <Play size={17} />}
              {timerRunning ? 'Таваққуф' : 'Оғоз'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(25 * 60);
                triggerHaptic('light');
              }}
            >
              <RotateCcw size={17} />
              Аз нав
            </button>
          </div>
        </section>
      )}

      {activeTab === 'profile' && (
        <section className="composer-card">
          <h2 style={{ fontSize: '16px' }}>Маълумоти профил ва ҳамоҳангсозӣ</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Шумо метавонед омори вазифаҳои худро мустақиман ба боти Telegram ирсол кунед ё нусхабардорӣ намоед.
          </p>
          <button type="button" className="btn-primary" onClick={sendSummaryToBot}>
            <Send size={16} />
            Фиристодани ҳисобот ба Бот
          </button>
        </section>
      )}

      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          <button
            type="button"
            className={`nav-btn ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('tasks');
              triggerHaptic('selection');
            }}
          >
            <ListTodo size={20} />
            <span>Вазифаҳо</span>
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'focus' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('focus');
              triggerHaptic('selection');
            }}
          >
            <Clock size={20} />
            <span>Тамаркуз</span>
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('profile');
              triggerHaptic('selection');
            }}
          >
            <User size={20} />
            <span>Профил</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
