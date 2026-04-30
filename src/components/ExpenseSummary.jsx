import { useMemo } from 'react'
import { useExpenses } from '../context/ExpenseContext'
import styles from './ExpenseSummary.module.css'

function ExpenseSummary() {
  const {
    expenses,
    totalAmount,
    categories,
    budget,
    thisMonthTotal,
    budgetUsagePercent,
    setBudget,
  } = useExpenses()

  const byCategory = useMemo(
    () =>
      categories.reduce((acc, category) => {
        const total = expenses
          .filter((expense) => expense.category === category)
          .reduce((sum, expense) => sum + expense.amount, 0)
        if (total > 0) {
          acc[category] = total
        }
        return acc
      }, {}),
    [expenses, categories],
  )

  return (
    <section className={styles.summary}>
      <h2 className={styles.title}>Overview</h2>
      <p className={styles.totalAmount}>${totalAmount.toFixed(2)}</p>
      <p className={styles.muted}>{expenses.length} transactions</p>

      <div className={styles.budgetBox}>
        <label htmlFor="budget" className={styles.budgetLabel}>
          Monthly budget
        </label>
        <input
          className={styles.input}
          id="budget"
          type="number"
          min="0"
          value={budget || ''}
          placeholder="Set budget"
          onChange={(event) => setBudget(event.target.value)}
        />
        <p className={styles.muted}>
          This month: ${thisMonthTotal.toFixed(2)} ({budgetUsagePercent.toFixed(1)}%)
        </p>
        <div className={styles.progressTrack}>
          <span className={styles.progressFill} style={{ width: `${budgetUsagePercent}%` }} />
        </div>
      </div>

      <div className={styles.chart}>
        <h3 className={styles.chartTitle}>Spending by category</h3>
        {Object.entries(byCategory).length === 0 && (
          <p className={styles.muted}>No category data yet.</p>
        )}
        {Object.entries(byCategory).map(([category, amount]) => {
          const percentage = totalAmount > 0 ? (amount / totalAmount) * 100 : 0
          return (
            <div key={category} className={styles.chartRow}>
              <div className={styles.chartHead}>
                <span>{category}</span>
                <span>${amount.toFixed(2)}</span>
              </div>
              <div className={styles.barTrack}>
                <span className={styles.barFill} style={{ width: `${percentage}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default ExpenseSummary
