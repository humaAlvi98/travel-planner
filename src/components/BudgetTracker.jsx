import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService } from '../services/api'

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
]

const CATEGORY_COLORS = {
  Attractions: 'bg-steel-600',
  Food: 'bg-steel-600',
  Culture: 'bg-purple-500',
  Outdoors: 'bg-green-500',
  Nightlife: 'bg-pink-500',
  Shopping: 'bg-yellow-500',
  Relaxation: 'bg-cyan-500',
  Travel: 'bg-pearl-1000',
  Other: 'bg-steel-400',
}

export default function BudgetTracker({ tripId }) {
  const [isEditing, setIsEditing] = useState(false)
  const [newBudget, setNewBudget] = useState('')
  const [newCurrency, setNewCurrency] = useState('USD')
  const queryClient = useQueryClient()

  const { data: budget, isLoading } = useQuery({
    queryKey: ['budget', tripId],
    queryFn: () => tripService.getBudget(tripId),
    enabled: !!tripId,
  })

  const updateMutation = useMutation({
    mutationFn: (data) => tripService.updateBudget(tripId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget', tripId] })
      setIsEditing(false)
    },
  })

  const handleSaveBudget = () => {
    updateMutation.mutate({
      budget: parseFloat(newBudget) || 0,
      currency: newCurrency,
    })
  }

  const getCurrencySymbol = (code) => {
    return CURRENCIES.find(c => c.code === code)?.symbol || code
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-steel-200 p-4">
        <div className="text-center text-steel-500 py-4">Loading budget...</div>
      </div>
    )
  }

  const symbol = getCurrencySymbol(budget?.currency || 'USD')
  const progressPercent = budget?.budget > 0
    ? Math.min((budget.totalSpent / budget.budget) * 100, 100)
    : 0

  return (
    <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
      <div className="p-4 border-b border-steel-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-lg">Budget</h3>
          <button
            onClick={() => {
              setNewBudget(budget?.budget || '')
              setNewCurrency(budget?.currency || 'USD')
              setIsEditing(!isEditing)
            }}
            className="text-sm text-steel-700 hover:text-sapphire-600"
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <select
                value={newCurrency}
                onChange={(e) => setNewCurrency(e.target.value)}
                className="px-3 py-2 border border-steel-300 rounded-lg"
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>{c.code}</option>
                ))}
              </select>
              <input
                type="number"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                placeholder="Enter budget"
                className="flex-1 px-3 py-2 border border-steel-300 rounded-lg"
              />
            </div>
            <button
              onClick={handleSaveBudget}
              disabled={updateMutation.isPending}
              className="w-full px-4 py-2 bg-midnight-900 text-pearl-100 rounded-lg hover:bg-midnight-700 disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Budget'}
            </button>
          </div>
        ) : (
          <>
            {budget?.budget > 0 ? (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-steel-600">
                    {symbol}{budget.totalSpent.toFixed(2)} spent
                  </span>
                  <span className="text-steel-600">
                    of {symbol}{budget.budget.toFixed(2)}
                  </span>
                </div>
                <div className="h-3 bg-steel-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      budget.isOverBudget ? 'bg-red-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                {budget.remaining !== null && (
                  <div className={`text-sm mt-1 ${budget.isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                    {budget.isOverBudget
                      ? `${symbol}${Math.abs(budget.remaining).toFixed(2)} over budget`
                      : `${symbol}${budget.remaining.toFixed(2)} remaining`
                    }
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-steel-500">
                <p>No budget set</p>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-steel-700 text-sm mt-1"
                >
                  Set a budget
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Category Breakdown */}
      {budget?.byCategory && Object.keys(budget.byCategory).length > 0 && (
        <div className="p-4 border-b border-steel-200">
          <h4 className="text-sm font-medium text-steel-700 mb-3">By Category</h4>
          <div className="space-y-2">
            {Object.entries(budget.byCategory)
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount]) => (
                <div key={category} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded ${CATEGORY_COLORS[category] || 'bg-steel-400'}`} />
                    <span className="text-sm">{category}</span>
                  </div>
                  <span className="text-sm font-medium">{symbol}{amount.toFixed(2)}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Daily Breakdown */}
      {budget?.byDay?.some(d => d.total > 0) && (
        <div className="p-4">
          <h4 className="text-sm font-medium text-steel-700 mb-3">By Day</h4>
          <div className="space-y-2">
            {budget.byDay
              .filter(d => d.total > 0)
              .map((day) => (
                <div key={day.dayNumber} className="flex items-center justify-between text-sm">
                  <span className="text-steel-600">Day {day.dayNumber}</span>
                  <span className="font-medium">{symbol}{day.total.toFixed(2)}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {!budget?.totalSpent && budget?.budget <= 0 && (
        <div className="p-4 text-center text-steel-500 text-sm">
          Add costs to events to track spending
        </div>
      )}
    </div>
  )
}
