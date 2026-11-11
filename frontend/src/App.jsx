import { BrowserRouter, Routes, Route } from "react-router";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import HomePage from "./pages/HomePage";
import SettingsPage from "./pages/SettingsPage";
import CalendarPage from "./pages/CalendarPage";
import DayDetailPage from "./pages/DayDetailPage";
import DayEntryPage from "./pages/DayEntryPage";
import FinanceListPage from "./pages/FinanceListPage";
import HealthHistoryPage from "./pages/HealthHistoryPage";
import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ログインしなくても開ける画面 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* ログインしている人だけ開ける画面 */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/calendar/:date" element={<DayDetailPage />} />
          <Route path="/calendar/:date/edit" element={<DayEntryPage />} />
          <Route path="/finance" element={<FinanceListPage />} />
          <Route path="/health-history" element={<HealthHistoryPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
