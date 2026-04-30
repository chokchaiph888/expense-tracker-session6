import { useExpenses } from '../context/ExpenseContext'
import styles from './ExpenseList.module.css'

const COLORS = {
  Food: '#ff9500',
  Transport: '#0077cc',
  Entertainment: '#8b5cf6',
  Shopping: '#ec4899',
  Health: '#10b981',
  Other: '#6b7280',
}

function ExpenseList() {
  const {
    filteredExpenses,
    deleteExpense,
    startEditExpense,
    filter,
    setFilter,
    categories,
    exportToCsv,
  } = useExpenses()

  return (
    <section className={styles.expenseListSection}>
      <div className={styles.listHeader}>
        <h2>Expenses</h2>
        <button
          type="button"
          className={`${styles.button} ${styles.secondary}`}
          onClick={exportToCsv}
        >
          Export CSV
        </button>
      </div>

      <div className={styles.tabs}>
        {['All', ...categories].map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setFilter(category)}
            className={`${styles.tab} ${filter === category ? styles.active : ''}`}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredExpenses.length === 0 ? (
        <p className={styles.muted}>No expenses in this filter.</p>
      ) : (
        filteredExpenses.map((expense) => (
          <article key={expense.id} className={styles.expenseItem}>
            <span
              className={styles.categoryDot}
              style={{ backgroundColor: COLORS[expense.category] || '#94a3b8' }}
            />
            <div className={styles.expenseMain}>
              <b>{expense.name}</b>
              <small className={styles.expenseMeta}>
                {expense.category} • {expense.date}
              </small>
            </div>
            <span className={styles.amount}>${expense.amount.toFixed(2)}</span>
            <button
              type="button"
              className={`${styles.button} ${styles.secondary}`}
              onClick={() => startEditExpense(expense.id)}
            >
              Edit
            </button>
            <button
              type="button"
              className={`${styles.button} ${styles.danger}`}
              onClick={() => deleteExpense(expense.id)}
            >
              Delete
            </button>
          </article>
        ))
      )}
    </section>
  )
}

export default ExpenseList
