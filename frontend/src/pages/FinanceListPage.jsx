import { useEffect, useState } from "react";
import { Link } from "react-router";
import "./FinanceListPage.css";

// 現在の年月を「2026-11」のような形式にする
function getCurrentMonth() {
  const today = new Date();

  return (
    today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0")
  );
}

// 年月選択の候補を作る
function createMonthOptions() {
  const currentYear = new Date().getFullYear();
  const options = [];

  for (let year = currentYear - 2; year <= currentYear + 1; year++) {
    for (let month = 1; month <= 12; month++) {
      options.push({
        value: `${year}-${String(month).padStart(2, "0")}`,
        label: `${year}年${month}月`,
      });
    }
  }

  return options.reverse();
}

function FinanceListPage() {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const monthOptions = createMonthOptions();

  // MySQLから取得した家計簿データ
  const [monthlyData, setMonthlyData] = useState({
    month: "",
    transactions: [],
    error: "",
  });

  // 表示月が変わるたびに家計簿を取得する
  useEffect(() => {
    let active = true;

    async function loadAccounts() {
      try {
        const [year, month] = selectedMonth.split("-");

        const response = await fetch(
          `http://localhost:8080/api/accounts/month/${year}/${Number(month)}`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("家計簿の取得に失敗しました。");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("家計簿のデータ形式が正しくありません。");
        }

        const accounts = data.map((item) => ({
          date: item.accountDate,
          type: item.type,
          category: item.category,
          detail: item.detail || "",
          amount: Number(item.amount),
        }));

        if (active) {
          setMonthlyData({
            month: selectedMonth,
            transactions: accounts,
            error: "",
          });
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setMonthlyData({
            month: selectedMonth,
            transactions: [],
            error: "家計簿を読み込めませんでした。",
          });
        }
      }
    }

    loadAccounts();

    return () => {
      active = false;
    };
  }, [selectedMonth]);

  // 読み込みが終わった月のデータだけ集計する
  const loading = monthlyData.month !== selectedMonth;

  const transactions = loading ? [] : monthlyData.transactions;

  // ② 収入合計
  const totalIncome = transactions
    .filter((item) => item.type === "収入")
    .reduce((sum, item) => sum + item.amount, 0);

  // ③ 支出合計
  const totalExpense = transactions
    .filter((item) => item.type === "支出")
    .reduce((sum, item) => sum + item.amount, 0);

  // ④ 収支合計
  const balance = totalIncome - totalExpense;

  // ⑤ カテゴリ別の支出合計
  const expenseGroups = {};

  transactions
    .filter((item) => item.type === "支出")
    .forEach((item) => {
      const category = item.category || "その他";

      expenseGroups[category] = (expenseGroups[category] || 0) + item.amount;
    });

  const expenseBreakdown = Object.entries(expenseGroups);

  // 金額の表示形式
  function formatYen(amount) {
    return amount.toLocaleString("ja-JP") + "円";
  }

  return (
    <div className="finance-page">
      <h1>家計簿一覧</h1>

      {/* ① 年月選択 */}
      <div className="finance-month">
        <label htmlFor="financeMonth">表示する年月</label>

        <select
          id="financeMonth"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {monthOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <p className="finance-demo-note">
        ※MySQLに保存した家計簿データを表示しています。
      </p>

      {loading && <p>家計簿を読み込み中...</p>}

      {!loading && monthlyData.error && <p role="alert">{monthlyData.error}</p>}

      {/* ② ③ ④ 月間集計 */}
      <div className="finance-summary">
        <section className="finance-summary-card">
          <h2>収入</h2>
          <p className="finance-income">{formatYen(totalIncome)}</p>
        </section>

        <section className="finance-summary-card">
          <h2>支出</h2>
          <p className="finance-expense">{formatYen(totalExpense)}</p>
        </section>

        <section className="finance-summary-card">
          <h2>収支</h2>
          <p className={balance >= 0 ? "finance-income" : "finance-expense"}>
            {balance > 0 ? "+" : ""}
            {formatYen(balance)}
          </p>
        </section>
      </div>

      {/* ⑤ 支出内訳 */}
      <section className="finance-card">
        <h2>支出内訳</h2>

        {expenseBreakdown.length === 0 ? (
          <p className="finance-empty">登録なし</p>
        ) : (
          <table className="finance-table">
            <thead>
              <tr>
                <th>項目</th>
                <th className="finance-number">金額</th>
              </tr>
            </thead>
            <tbody>
              {expenseBreakdown.map(([category, amount]) => (
                <tr key={category}>
                  <td>{category}</td>
                  <td className="finance-number">{formatYen(amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* ⑥ 家計簿一覧 */}
      <section className="finance-card">
        <h2>一覧</h2>

        {transactions.length === 0 ? (
          <p className="finance-empty">登録なし</p>
        ) : (
          <div className="finance-table-scroll">
            <table className="finance-table">
              <thead>
                <tr>
                  <th>日付</th>
                  <th>収支</th>
                  <th>項目</th>
                  <th>詳細</th>
                  <th className="finance-number">金額</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <Link to={`/calendar/${item.date}`}>
                        {Number(item.date.slice(5, 7))}/
                        {Number(item.date.slice(8, 10))}
                      </Link>
                    </td>
                    <td>{item.type}</td>
                    <td>{item.category}</td>
                    <td>{item.detail}</td>
                    <td className="finance-number">{formatYen(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ⑦ TOPへ戻る */}
      <div className="finance-actions">
        <Link to="/" className="finance-back">
          TOPへ戻る
        </Link>
      </div>
    </div>
  );
}

export default FinanceListPage;
