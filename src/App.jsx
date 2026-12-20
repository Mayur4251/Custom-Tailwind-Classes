import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'taskflow-tasks-v1'

const starterTasks = [
  { id: 'learn-react', title: 'Learn React', completed: false },
  { id: 'practice-tailwind', title: 'Practice Tailwind CSS', completed: true },
  { id: 'build-taskflow', title: 'Build Taskflow App', completed: false },
]

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return starterTasks
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : starterTasks
  } catch (error) {
    console.error('Unable to load saved tasks:', error)
    return starterTasks
  }
}

function TaskRow({ task, onToggle, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)

  const saveEdit = (event) => {
    event.preventDefault()
    const nextTitle = title.trim()
    if (!nextTitle) return
    onEdit(task.id, nextTitle)
    setEditing(false)
  }

  return (
    <li className="task-card group flex min-h-[56px] items-center gap-3">
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        className={`task-check ${task.completed ? 'task-check-complete' : ''}`}
        aria-label={task.completed ? `Mark ${task.title} as pending` : `Mark ${task.title} as completed`}
      >
        {task.completed && <span aria-hidden="true">✓</span>}
      </button>

      {editing ? (
        <form onSubmit={saveEdit} className="flex min-w-0 flex-1 items-center gap-2">
          <input
            autoFocus
            aria-label="Edit task title"
            className="task-input !py-1.5"
            maxLength={100}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setTitle(task.title)
                setEditing(false)
              }
            }}
          />
          <button type="submit" className="text-sm font-semibold text-[#5142d2]">Save</button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setTitle(task.title)
            setEditing(true)
          }}
          className={`min-w-0 flex-1 truncate text-left text-sm ${task.completed ? 'text-slate-500 line-through' : 'text-slate-700'}`}
          aria-label={`Edit ${task.title}`}
        >
          {task.title}
        </button>
      )}

      <button type="button" onClick={() => onDelete(task)} className="delete-btn">Delete</button>
    </li>
  )
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [newTitle, setNewTitle] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch (error) {
      console.error('Unable to save tasks:', error)
    }
  }, [tasks])

  const completedCount = tasks.filter((task) => task.completed).length
  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === 'Pending') return !task.completed
    if (filter === 'Completed') return task.completed
    return true
  }), [filter, tasks])

  const addTask = (event) => {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setTasks((current) => [...current, { id: `${Date.now()}`, title, completed: false }])
    setNewTitle('')
  }

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  const editTask = (id, title) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, title } : task))
  }

  const deleteTask = (task) => {
    if (window.confirm(`Delete "${task.title}"?`)) {
      setTasks((current) => current.filter((item) => item.id !== task.id))
    }
  }

  return (
    <main className="app-container min-h-screen px-3 py-3 sm:px-6 sm:py-6">
      <section className="taskflow-panel mx-auto max-w-[880px]">
        <header className="flex items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-6">
          <span className="font-[Manrope] text-xl font-bold tracking-tight text-[#5142d2]">Taskflow.</span>
          <span className="workspace-badge">My Workspace</span>
        </header>

        <div className="px-4 pb-5 pt-6 sm:px-6">
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-slate-900">My Tasks</h1>
          <p className="mt-2 text-sm text-slate-600">Organize your work and stay productive.</p>

          <section aria-label="Task counts" className="mt-4 grid grid-cols-2 gap-3">
            <article className="stat-box">
              <p className="text-xs text-slate-500">Total Tasks</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{tasks.length}</p>
            </article>
            <article className="stat-box stat-box-complete">
              <p className="text-xs text-slate-500">Completed</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-600">{completedCount}</p>
            </article>
          </section>

          <form onSubmit={addTask} className="mt-3 flex gap-2">
            <input
              aria-label="Enter a new task"
              className="task-input min-w-0 flex-1"
              maxLength={100}
              placeholder="Enter a new task..."
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
            />
            <button type="submit" className="primary-btn">+ Add</button>
          </form>

          <nav aria-label="Filter tasks" className="mt-3 flex gap-2">
            {['All', 'Pending', 'Completed'].map((option) => (
              <button
                type="button"
                key={option}
                onClick={() => setFilter(option)}
                aria-pressed={filter === option}
                className={`filter-btn ${filter === option ? `filter-${option.toLowerCase()}` : ''}`}
              >
                {option}
              </button>
            ))}
          </nav>

          {visibleTasks.length > 0 ? (
            <ul className="mt-3 space-y-3">
              {visibleTasks.map((task) => (
                <TaskRow key={task.id} task={task} onToggle={toggleTask} onEdit={editTask} onDelete={deleteTask} />
              ))}
            </ul>
          ) : (
            <p className="empty-state mt-3">{filter === 'All' ? 'No tasks yet. Add one above to get started.' : `No ${filter.toLowerCase()} tasks.`}</p>
          )}
        </div>
      </section>
    </main>
  )
}
