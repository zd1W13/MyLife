import { useEffect, useState } from "react";
import { Link } from "react-router";
import "./CalendarPage.css";

function CalendarPage() {
  const today = new Date();

  // 表示している年月
  const [viewDate, setViewDate] = useState(new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  // MySQLから取得した予定
  const [monthlySchedules, setMonthlySchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 表示している月の予定をMySQLから取得
  useEffect(() => {
    let active = true;

    async function loadMonthlySchedules() {
      setLoading(true);
      setError("");
      setMonthlySchedules([]);

      try {
        const response = await fetch(
          `http://localhost:8080/api/schedules/month/${year}/${month + 1}`,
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

        if (active) {
          setMonthlySchedules(data);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setError("予定を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMonthlySchedules();

    return () => {
      active = false;
    };
  }, [year, month]);

  // 日付ごとに予定をまとめる
  const schedulesByDate = {};

  monthlySchedules.forEach((schedule) => {
    const date = schedule.scheduleDate;

    if (!date || !schedule.scheduleTime) {
      return;
    }

    if (!schedulesByDate[date]) {
      schedulesByDate[date] = [];
    }

    schedulesByDate[date].push({
      time: schedule.scheduleTime.slice(0, 5),
      title: schedule.title,
    });
  });

  // 月初めの曜日と月末の日付
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  // 7列のカレンダー用配列
  const totalCells = Math.ceil((firstDay + lastDate) / 7) * 7;

  const days = Array.from({ length: totalCells }, (_, index) => {
    const day = index - firstDay + 1;

    return day >= 1 && day <= lastDate ? day : null;
  });

  // 前月・翌月へ移動
  function changeMonth(amount) {
    setViewDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + amount, 1),
    );
  }

  return (
    <div className="month-calendar-page">
      <h1>カレンダー</h1>

      <div className="month-calendar-card">
        <div className="month-calendar-navigation">
          <button type="button" onClick={() => changeMonth(-1)}>
            ◀ 前月
          </button>

          <h2>
            {year}年{month + 1}月
          </h2>

          <button type="button" onClick={() => changeMonth(1)}>
            翌月 ▶
          </button>
        </div>

        {loading && <p>予定を読み込み中...</p>}

        {error && <p role="alert">{error}</p>}

        <div className="month-calendar-scroll">
          <div className="month-calendar-grid">
            {["日", "月", "火", "水", "木", "金", "土"].map((day, index) => (
              <div
                key={day}
                className={`month-calendar-weekday ${
                  index === 0 ? "sunday" : index === 6 ? "saturday" : ""
                }`}
              >
                {day}
              </div>
            ))}

            {days.map((day, index) => {
              if (day === null) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="month-calendar-empty"
                  />
                );
              }

              // 日付のURLを作成
              const date =
                `${year}-` +
                `${String(month + 1).padStart(2, "0")}-` +
                `${String(day).padStart(2, "0")}`;

              // MySQLから取得した、この日の予定
              const schedules = schedulesByDate[date] || [];

              // 時間順に並べる
              const sortedSchedules = [...schedules].sort((a, b) =>
                a.time.localeCompare(b.time),
              );

              const isToday =
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();

              const weekDay = index % 7;

              return (
                <Link
                  key={date}
                  to={`/calendar/${date}`}
                  className={`month-calendar-cell ${
                    isToday ? "current-day" : ""
                  }`}
                >
                  <span
                    className={`month-calendar-date ${
                      weekDay === 0 ? "sunday" : weekDay === 6 ? "saturday" : ""
                    }`}
                  >
                    {day}
                  </span>

                  <div className="month-calendar-schedules">
                    {sortedSchedules.map((schedule, i) => (
                      <div key={i} className="month-calendar-schedule">
                        <span>{schedule.time}</span>
                        <span>{schedule.title}</span>
                      </div>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="month-calendar-footer">
          <Link to="/" className="month-calendar-back">
            TOPへ戻る
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CalendarPage;
