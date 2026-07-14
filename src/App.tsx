import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ModalProvider } from './context/ModalContext';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import { LoadingScreen } from './components/LoadingScreen';
import { DashboardPage } from './pages/DashboardPage';

const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('./pages/SignupPage').then((m) => ({ default: m.SignupPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const TransactionsPage = lazy(() => import('./pages/TransactionsPage').then((m) => ({ default: m.TransactionsPage })));
const IncomePage = lazy(() => import('./pages/IncomePage').then((m) => ({ default: m.IncomePage })));
const ExpensesPage = lazy(() => import('./pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage })));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })));
const BudgetPage = lazy(() => import('./pages/BudgetPage').then((m) => ({ default: m.BudgetPage })));
const SavingsPage = lazy(() => import('./pages/SavingsPage').then((m) => ({ default: m.SavingsPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const HelpPage = lazy(() => import('./pages/HelpPage').then((m) => ({ default: m.HelpPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <ModalProvider>
              <Routes>
                <Route
                  path="/login"
                  element={
                    <PublicRoute>
                      <Suspense fallback={<LoadingScreen />}>
                        <LoginPage />
                      </Suspense>
                    </PublicRoute>
                  }
                />
                <Route
                  path="/signup"
                  element={
                    <PublicRoute>
                      <Suspense fallback={<LoadingScreen />}>
                        <SignupPage />
                      </Suspense>
                    </PublicRoute>
                  }
                />
                <Route
                  path="/forgot-password"
                  element={
                    <PublicRoute>
                      <Suspense fallback={<LoadingScreen />}>
                        <ForgotPasswordPage />
                      </Suspense>
                    </PublicRoute>
                  }
                />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardPage />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route
                    path="transactions"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <TransactionsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="income"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <IncomePage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="expenses"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <ExpensesPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="categories"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <CategoriesPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="budget"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <BudgetPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="savings"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <SavingsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="reports"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <ReportsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="profile"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <ProfilePage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="settings"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <SettingsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="help"
                    element={
                      <Suspense fallback={<LoadingScreen />}>
                        <HelpPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  path="*"
                  element={
                    <Suspense fallback={<LoadingScreen />}>
                      <NotFoundPage />
                    </Suspense>
                  }
                />
              </Routes>
            </ModalProvider>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
