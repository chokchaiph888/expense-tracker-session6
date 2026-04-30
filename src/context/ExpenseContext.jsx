import { createContext, useContext, useEffect, useReducer } from 'react'

const ExpenseContext = createContext()

const STORAGE_KEY = 'expense-tracker-state'
const CATEGORIES = [
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'Health',
  'Other',
]

const initialState = {
  expenses: [],
  filter: 'All',
  budget: 0,
  editingExpenseId: null,
}

function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) {
      return initialState
    }
    const parsed = JSON.parse(saved)
    return {
      ...initialState,
      expenses: parsed.expenses ?? [],
      budget: parsed.budget ?? 0,
    }
  } catch (error) {
    console.error('Failed to read saved expenses', error)
    return initialState
  }
}

function expenseReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return { ...state, expenses: [...state.expenses, action.payload] }
    case 'UPDATE':
      return {
        ...state,
        expenses: state.expenses.map((expense) =>
          expense.id === action.payload.id ? action.payload : expense,
        ),
      }
    case 'DELETE':
      return {
        ...state,
        expenses: state.expenses.filter((expense) => expense.id !== action.payload),
      }
    case 'FILTER':
      return { ...state, filter: action.payload }
    case 'SET_BUDGET':
      return { ...state, budget: action.payload }
    case 'START_EDIT':
      return { ...state, editingExpenseId: action.payload }
    case 'CANCEL_EDIT':
      return { ...state, editingExpenseId: null }
    default:
      return state
  }
}

export function ExpenseProvider({ children }) {
  const [state, dispatch] = useReducer(expenseReducer, initialState, getInitialState)

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ expenses: state.expenses, budget: state.budget }),
    )
  }, [state.expenses, state.budget])

  const totalAmount = state.expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const filteredExpenses =
    state.filter === 'All'
      ? state.expenses
      : state.expenses.filter((expense) => expense.category === state.filter)

  const sortedFilteredExpenses = [...filteredExpenses].sort((a, b) => {
    const dateDiff = new Date(b.date) - new Date(a.date)
    if (dateDiff !== 0) {
      return dateDiff
    }
    return b.id - a.id
  })

  const currentMonthKey = new Date().toISOString().slice(0, 7)
  const thisMonthTotal = state.expenses
    .filter((expense) => expense.date.startsWith(currentMonthKey))
    .reduce((sum, expense) => sum + expense.amount, 0)
  const budgetUsagePercent =
    state.budget > 0 ? Math.min((thisMonthTotal / state.budget) * 100, 100) : 0

  const editingExpense =
    state.expenses.find((expense) => expense.id === state.editingExpenseId) ?? null

  function addExpense(name, amount, category, date) {
    dispatch({
      type: 'ADD',
      payload: {
        id: Date.now(),
        name,
        amount: parseFloat(amount),
        category,
        date,
      },
    })
  }

  function updateExpense(id, name, amount, category, date) {
    dispatch({
      type: 'UPDATE',
      payload: {
        id,
        name,
        amount: parseFloat(amount),
        category,
        date,
      },
    })
    dispatch({ type: 'CANCEL_EDIT' })
  }

  function startEditExpense(id) {
    dispatch({ type: 'START_EDIT', payload: id })
  }

  function cancelEditExpense() {
    dispatch({ type: 'CANCEL_EDIT' })
  }

  function deleteExpense(id) {
    dispatch({ type: 'DELETE', payload: id })
  }

  function setFilter(category) {
    dispatch({ type: 'FILTER', payload: category })
  }

  function setBudget(value) {
    dispatch({ type: 'SET_BUDGET', payload: Number(value) || 0 })
  }

  function exportToCsv() {
    const header = ['Name', 'Amount', 'Category', 'Date']
    const rows = state.expenses.map((expense) => [
      expense.name,
      expense.amount.toFixed(2),
      expense.category,
      expense.date,
    ])
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `expenses-${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <ExpenseContext.Provider
      value={{
        expenses: state.expenses,
        filteredExpenses: sortedFilteredExpenses,
        totalAmount,
        filter: state.filter,
        categories: CATEGORIES,
        budget: state.budget,
        thisMonthTotal,
        budgetUsagePercent,
        editingExpense,
        addExpense,
        updateExpense,
        startEditExpense,
        cancelEditExpense,
        deleteExpense,
        setFilter,
        setBudget,
        exportToCsv,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useExpenses() {
  return useContext(ExpenseContext)
}
