import { TransactionList } from '../components/TransactionList';

export function ExpensesPage() {
  return <TransactionList filterType="expense" title="Expenses" />;
}
