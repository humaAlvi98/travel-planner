import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { taskService, tripService } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import TaskItem from './TaskItem'

const categories = [
  { id: 'booking', label: 'Booking', icon: '🎫' },
  { id: 'research', label: 'Research', icon: '🔍' },
  { id: 'packing', label: 'Packing', icon: '🧳' },
  { id: 'other', label: 'Other', icon: '📋' }
]

export default function TripTasks({ tripId, isCollapsible = true }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newTask, setNewTask] = useState({
    title: '',
    category: 'other',
    dueDate: '',
    assignedTo: null
  })
  const [filter, setFilter] = useState('all') // 'all', 'mine', 'pending', 'done'

  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', tripId],
    queryFn: () => taskService.getAll(tripId),
    enabled: !!tripId,
  })

  const { data: collaborators } = useQuery({
    queryKey: ['collaborators', tripId],
    queryFn: () => tripService.getCollaborators(tripId),
    enabled: !!tripId,
  })

  const allCollaborators = [
    collaborators?.owner,
    ...(collaborators?.collaborators || [])
  ].filter(Boolean)

  const addTaskMutation = useMutation({
    mutationFn: (task) => taskService.add(tripId, task),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', tripId] })
      setShowAddForm(false)
      setNewTask({ title: '', category: 'other', dueDate: '', assignedTo: null })
      toast.success('Task added!')
    },
    onError: () => {
      toast.error('Failed to add task')
    }
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ taskId, status }) => taskService.updateStatus(tripId, taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', tripId] })
    }
  })

  const assignMutation = useMutation({
    mutationFn: ({ taskId, userId, userName }) => taskService.assign(tripId, taskId, userId, userName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', tripId] })
      toast.success('Task assigned!')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (taskId) => taskService.delete(tripId, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', tripId] })
      toast.success('Task deleted')
    }
  })

  const filteredTasks = useMemo(() => {
    let filtered = [...tasks]

    switch (filter) {
      case 'mine':
        filtered = filtered.filter(t => t.assignedTo?.userId === user?.id)
        break
      case 'pending':
        filtered = filtered.filter(t => t.status !== 'done')
        break
      case 'done':
        filtered = filtered.filter(t => t.status === 'done')
        break
    }

    // Sort: pending first, then in-progress, then done
    const statusOrder = { pending: 0, 'in-progress': 1, done: 2 }
    filtered.sort((a, b) => statusOrder[a.status] - statusOrder[b.status])

    return filtered
  }, [tasks, filter, user?.id])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'done').length
    const myTasks = tasks.filter(t => t.assignedTo?.userId === user?.id).length
    return { total, completed, myTasks }
  }, [tasks, user?.id])

  const handleAddTask = (e) => {
    e.preventDefault()
    if (newTask.title.trim()) {
      addTaskMutation.mutate({
        ...newTask,
        createdBy: { userId: user?.id, name: user?.name || 'You' }
      })
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
      {/* Header */}
      <div
        className={`px-4 py-4 border-b border-steel-100 ${
          isCollapsible ? 'cursor-pointer hover:bg-pearl-100' : ''
        }`}
        onClick={() => isCollapsible && setIsCollapsed(!isCollapsed)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <span className="text-xl">✓</span>
            </div>
            <div>
              <h3 className="font-bold text-midnight-900">Things to Do</h3>
              <p className="text-xs text-steel-500">{stats.completed}/{stats.total} complete</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isCollapsed && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowAddForm(!showAddForm)
                }}
                className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add
              </button>
            )}

            {isCollapsible && (
              <svg
                className={`w-5 h-5 text-steel-400 transition-transform ${isCollapsed ? '' : 'rotate-180'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            )}
          </div>
        </div>
      </div>

      {!isCollapsed && (
        <div className="p-4">
          {/* Add Task Form */}
          {showAddForm && (
            <form onSubmit={handleAddTask} className="mb-4 p-4 bg-pearl-100 rounded-xl space-y-3">
              <input
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="What needs to be done?"
                className="w-full px-4 py-2.5 border border-steel-200 rounded-xl focus:ring-2 focus:ring-sapphire-400 focus:border-transparent bg-white"
                autoFocus
              />

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewTask({ ...newTask, category: cat.id })}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      newTask.category === cat.id
                        ? 'bg-sapphire-100 text-sapphire-600'
                        : 'bg-white text-steel-600 hover:bg-steel-100'
                    }`}
                  >
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="flex-1 px-3 py-2 border border-steel-200 rounded-xl text-sm bg-white"
                  placeholder="Due date (optional)"
                />
                <select
                  value={newTask.assignedTo?.userId || ''}
                  onChange={(e) => {
                    const collab = allCollaborators.find(c => c.userId === e.target.value)
                    setNewTask({
                      ...newTask,
                      assignedTo: collab ? { userId: collab.userId, name: collab.name } : null
                    })
                  }}
                  className="flex-1 px-3 py-2 border border-steel-200 rounded-xl text-sm bg-white"
                >
                  <option value="">Unassigned</option>
                  {allCollaborators.map((collab) => (
                    <option key={collab.userId} value={collab.userId}>
                      {collab.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-steel-600 hover:bg-steel-100 rounded-lg text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTask.title.trim() || addTaskMutation.isPending}
                  className="px-4 py-2 bg-sapphire-500 text-white rounded-lg text-sm font-medium hover:bg-midnight-700 disabled:opacity-50"
                >
                  Add Task
                </button>
              </div>
            </form>
          )}

          {/* Filters */}
          <div className="flex gap-1 mb-4">
            {[
              { id: 'all', label: 'All' },
              { id: 'mine', label: 'Mine' },
              { id: 'pending', label: 'To Do' },
              { id: 'done', label: 'Done' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter === f.id
                    ? 'bg-midnight-900 text-white'
                    : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Task List */}
          {isLoading ? (
            <div className="text-center py-6 text-steel-500 text-sm">Loading...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                <span className="text-2xl">📝</span>
              </div>
              <p className="text-sm text-steel-500">
                {filter === 'all'
                  ? 'No things to do yet'
                  : 'No items match filter'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  collaborators={allCollaborators}
                  currentUserId={user?.id}
                  onStatusChange={(taskId, status) => updateStatusMutation.mutate({ taskId, status })}
                  onAssign={(taskId, userId, userName) => assignMutation.mutate({ taskId, userId, userName })}
                  onDelete={(taskId) => {
                    if (confirm('Delete this task?')) {
                      deleteMutation.mutate(taskId)
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
