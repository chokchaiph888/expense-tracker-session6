import { useState } from 'react'
import { useExpenses } from '../context/ExpenseContext'
import styles from './AddExpenseForm.module.css'

function toInputDate(value) {
  if (!value) {
    return new Date().toISOString().slice(0, 10)
  }
  return value.slice(0, 10)
}

function AddExpenseForm() {
  const {
    addExpense,
    updateExpense,
    editingExpense,
    cancelEditExpense,
    categories,
  } = useExpenses()
  const [error, setError] = useState('')
  const formKey = editingExpense ? `edit-${editingExpense.id}` : 'new-expense'

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') || '')
    const amount = String(formData.get('amount') || '')
    const category = String(formData.get('category') || categories[0])
    const date = String(formData.get('date') || '')

    if (!name.trim()) {
      setError('Enter name')
      return
    }
    if (!amount || parseFloat(amount) <= 0) {
      setError('Enter amount')
      return
    }
    if (!date) {
      setError('Pick date')
      return
    }

    if (editingExpense) {
      updateExpense(editingExpense.id, name.trim(), amount, category, date)
    } else {
      addExpense(name.trim(), amount, category, date)
    }
    event.currentTarget.reset()
    setError('')
  }

  function handleCancelEdit() {
    cancelEditExpense()
    setError('')
  }

  return (
    <section className={styles.addForm}>
      <h2 className={styles.title}>{editingExpense ? 'Edit expense' : 'Add expense'}</h2>
      <form key={formKey} onSubmit={handleSubmit} className={styles.form}>
        {error && <p className={styles.formError}>{error}</p>}
        <input
          className={styles.input}
          name="name"
          defaultValue={editingExpense?.name || ''}
          placeholder="Expense name"
        />
        <input
          className={styles.input}
          name="amount"
          type="number"
          min="0"
          step="0.01"
          defaultValue={editingExpense ? String(editingExpense.amount) : ''}
          placeholder="Amount"
        />
        <input
          className={styles.input}
          name="date"
          type="date"
          defaultValue={editingExpense ? toInputDate(editingExpense.date) : new Date().toISOString().slice(0, 10)}
        />
        <select
          className={styles.select}
          name="category"
          defaultValue={editingExpense?.category || categories[0]}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <div className={styles.actions}>
          <button type="submit" className={styles.button}>
            {editingExpense ? 'Save' : '+ Add'}
          </button>
          {editingExpense && (
            <button
              type="button"
              className={`${styles.button} ${styles.secondary}`}
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

export default AddExpenseForm
