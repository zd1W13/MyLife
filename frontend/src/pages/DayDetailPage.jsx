import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import "./DayDetailPage.css";

function DayDetailPage() {
  // URLから選択した日付を取得する
  const { date } = useParams();

  const [year, month, day] = (date || "").split("-").map(Number);

  const selectedDate = new Date(year, month - 1, day);

  const isValidDate =
    /^\d{4}-\d{2}-\d{2}$/.test(date || "") &&
    selectedDate.getFullYear() === year &&
    selectedDate.getMonth() === month - 1 &&
    selectedDate.getDate() === day;

  // MySQLから取得した予定を管理
  const [schedules, setSchedules] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleError, setScheduleError] = useState("");

  const [dbAccounts, setDbAccounts] = useState([]);
  const [accountLoading, setAccountLoading] = useState(true);

  const [accountError, setAccountError] = useState("");

  const [dbHealth, setDbHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState("");

  const [dbDiary, setDbDiary] = useState("");
  const [diaryLoading, setDiaryLoading] = useState(true);
  const [diaryError, setDiaryError] = useState("");

  // MySQLから指定した日付の予定を取得
  useEffect(() => {
    if (!isValidDate) {
      return;
    }

    let active = true;

    async function loadSchedules() {
      setScheduleLoading(true);
      setScheduleError("");
      setSchedules([]);

      try {
        const response = await fetch(
          `http://localhost:8080/api/schedules/${date}`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("予定の取得に失敗しました。");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("予定のデータ形式が正しくありません。");
        }

        // JavaのデータをReactで使う形式に変換
        const formattedSchedules = data.map((item) => ({
          time: item.scheduleTime.slice(0, 5),
          title: item.title,
          reminder: item.reminder,
        }));

        if (active) {
          setSchedules(formattedSchedules);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setScheduleError("予定を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setScheduleLoading(false);
        }
      }
    }

    loadSchedules();

    return () => {
      active = false;
    };
  }, [date, isValidDate]);

  // MySQLから指定した日付の家計簿を取得
  useEffect(() => {
    if (!isValidDate) return;

    let active = true;

    async function loadAccounts() {
      setAccountLoading(true);
      setAccountError("");
      setDbAccounts([]);

      try {
        const response = await fetch(
          `http://localhost:8080/api/accounts/${date}`,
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

        if (active) {
          setDbAccounts(data);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setAccountError("家計簿を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setAccountLoading(false);
        }
      }
    }

    loadAccounts();

    return () => {
      active = false;
    };
  }, [date, isValidDate]);

  // MySQLから指定した日付の体調記録を取得
  useEffect(() => {
    if (!isValidDate) return;

    let active = true;

    async function loadHealth() {
      setHealthLoading(true);
      setHealthError("");
      setDbHealth(null);

      try {
        const response = await fetch(
          `http://localhost:8080/api/health/${date}`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("体調記録の取得に失敗しました。");
        }

        const data = await response.json();

        if (active) {
          setDbHealth(data && Object.keys(data).length > 0 ? data : null);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setHealthError("体調記録を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setHealthLoading(false);
        }
      }
    }

    loadHealth();

    return () => {
      active = false;
    };
  }, [date, isValidDate]);

  // MySQLから指定した日付の日記を取得
  useEffect(() => {
    if (!isValidDate) return;

    let active = true;

    async function loadDiary() {
      setDiaryLoading(true);
      setDiaryError("");
      setDbDiary("");

      try {
        const response = await fetch(
          `http://localhost:8080/api/diaries/${date}`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("日記の取得に失敗しました。");
        }

        const data = await response.json();

        if (active) {
          setDbDiary(data.content ?? "");
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setDiaryError("日記を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setDiaryLoading(false);
        }
      }
    }

    loadDiary();

    return () => {
      active = false;
    };
  }, [date, isValidDate]);

  if (!isValidDate) {
    return (
      <div className="day-detail-page">
        <h2>日付が正しくありません。</h2>
        <Link to="/calendar">カレンダーに戻る</Link>
      </div>
    );
  }

  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const weekday = weekdays[selectedDate.getDay()];

  return (
    <div className="day-detail-page">
      <h1>
        {year}年{month}月{day}日（{weekday}）
      </h1>

      <p className="day-detail-demo">
        ※予定・家計簿・体調・日記はMySQLから取得しています。
      </p>

      <div className="day-detail-card">
        {/* ① 予定 */}
        <section className="day-detail-section">
          <h2>予定</h2>

          {scheduleLoading ? (
            <p>予定を読み込み中...</p>
          ) : scheduleError ? (
            <p role="alert">{scheduleError}</p>
          ) : schedules.length > 0 ? (
            <div className="day-detail-schedule-list">
              {[...schedules]
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((schedule, index) => (
                  <p key={index}>
                    <span>{schedule.time}</span>
                    <span>{schedule.title}</span>
                  </p>
                ))}
            </div>
          ) : (
            <p className="day-detail-empty">登録なし</p>
          )}
        </section>

        {/* ② 家計簿 */}
        <section className="day-detail-section">
          <h2>家計簿</h2>

          {accountLoading ? (
            <p>家計簿を読み込み中...</p>
          ) : accountError ? (
            <p role="alert">{accountError}</p>
          ) : dbAccounts.length > 0 ? (
            <div className="day-detail-table-wrap">
              <table className="day-detail-table">
                <thead>
                  <tr>
                    <th>収支</th>
                    <th>項目</th>
                    <th>詳細</th>
                    <th>金額</th>
                  </tr>
                </thead>

                <tbody>
                  {dbAccounts.map((account) => (
                    <tr key={account.accountId}>
                      <td>{account.type}</td>
                      <td>{account.category}</td>
                      <td>{account.detail}</td>
                      <td className="day-detail-amount">
                        {Number(account.amount).toLocaleString()}円
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="day-detail-empty">登録なし</p>
          )}
        </section>

        {/* ③ 体調 */}
        <section className="day-detail-section">
          <h2>体調</h2>

          {healthLoading ? (
            <p>体調記録を読み込み中...</p>
          ) : healthError ? (
            <p role="alert">{healthError}</p>
          ) : dbHealth ? (
            <div className="day-detail-health">
              <p>
                体温：
                {dbHealth.temperature == null
                  ? "なし"
                  : `${dbHealth.temperature}℃`}
              </p>
              <p>
                体重：
                {dbHealth.weightKg == null ? "なし" : `${dbHealth.weightKg}kg`}
              </p>
              <p>
                体脂肪率：
                {dbHealth.bodyFatPercent == null
                  ? "なし"
                  : `${dbHealth.bodyFatPercent}%`}
              </p>
              <p>気分：{dbHealth.mood || "なし"}</p>
              <p>体調：{dbHealth.condition || "なし"}</p>
              <p>体調メモ：{dbHealth.note || "なし"}</p>
            </div>
          ) : (
            <p className="day-detail-empty">登録なし</p>
          )}
        </section>

        {/* ④ 日記 */}

        <section className="day-detail-section">
          <h2>日記</h2>

          {diaryLoading ? (
            <p>日記を読み込み中...</p>
          ) : diaryError ? (
            <p role="alert">{diaryError}</p>
          ) : (
            <textarea
              className="day-detail-diary"
              value={dbDiary}
              placeholder="登録なし"
              readOnly
            />
          )}
        </section>

        {/* ⑤ ⑥ 画面移動 */}
        <div className="day-detail-actions">
          <Link to={`/calendar/${date}/edit`} className="day-detail-edit">
            登録・編集
          </Link>

          <Link to="/calendar" className="day-detail-back">
            カレンダーに戻る
          </Link>
          <Link to="/" className="day-detail-back">
            TOPに戻る
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DayDetailPage;
