import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import "./HomePage.css";

function getWeatherInfo(code) {
  if (code === 0) {
    return { icon: "☀️", text: "晴れ" };
  }
  if (code === 1 || code === 2) {
    return { icon: "🌤️", text: "晴れ・曇り" };
  }
  if (code === 3) {
    return { icon: "☁️", text: "曇り" };
  }
  if (code === 45 || code === 48) {
    return { icon: "🌫️", text: "霧" };
  }
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { icon: "🌧️", text: "雨" };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { icon: "❄️", text: "雪" };
  }
  if ([95, 96, 99].includes(code)) {
    return { icon: "⛈️", text: "雷雨" };
  }

  return { icon: "❔", text: "不明" };
}

function getClothingSuggestion(weather, preference) {
  // 実際の最高・最低気温を取得
  const maxTemp = weather?.daily?.temperature_2m_max?.[0];
  const minTemp = weather?.daily?.temperature_2m_min?.[0];

  if (typeof maxTemp !== "number" || typeof minTemp !== "number") {
    return null;
  }

  // 暑がり・寒がりによって判断基準を調整
  let adjustedTemp = maxTemp;

  if (preference === "暑がり") {
    adjustedTemp += 3;
  } else if (preference === "寒がり") {
    adjustedTemp -= 3;
  }

  let tops;
  let outer;
  let bottoms;

  // 気温に応じて服装を決定
  if (adjustedTemp >= 28) {
    tops = "半袖Tシャツ";
    outer = "基本的になし";
    bottoms = "薄手のパンツ・スカート";
  } else if (adjustedTemp >= 24) {
    tops = "半袖トップス";
    outer = "薄手のカーディガン";
    bottoms = "軽めのパンツ・スカート";
  } else if (adjustedTemp >= 20) {
    tops = "長袖シャツ";
    outer = "カーディガン";
    bottoms = "ロングパンツ・スカート";
  } else if (adjustedTemp >= 16) {
    tops = "薄手のニット";
    outer = "ジャケット";
    bottoms = "ロングパンツ";
  } else if (adjustedTemp >= 12) {
    tops = "ニット";
    outer = "コート";
    bottoms = "暖かめのロングパンツ";
  } else if (adjustedTemp >= 8) {
    tops = "厚手のニット";
    outer = "冬用コート";
    bottoms = "厚手のパンツ";
  } else {
    tops = "保温インナー＋厚手のニット";
    outer = "ダウンジャケット";
    bottoms = "防寒パンツ";
  }

  // 朝晩の冷え込みも考慮
  let advice;

  if (minTemp <= 10) {
    advice = "朝晩は冷え込むので、防寒対策を忘れずに！";
  } else if (maxTemp - minTemp >= 8) {
    advice = "寒暖差が大きいので、脱ぎ着しやすい服がおすすめ！";
  } else {
    advice = "気温に合わせて快適に過ごそう！";
  }

  return {
    tops,
    outer,
    bottoms,
    advice,
  };
}

function getRailwayOfficialUrl(operatorName, lineName) {
  // 東京メトロ東西線は専用ページを開く
  if (operatorName === "東京メトロ" && lineName === "東西線") {
    return "https://www.tokyometro.jp/unkou/history/touzai.html";
  }

  // 鉄道会社ごとの公式運行情報ページ
  const officialUrls = {
    JR東日本: "https://traininfo.jreast.co.jp/train_info/kanto.aspx",

    京成電鉄: "https://new-www.keisei.co.jp/traininfo/index.php",

    東京メトロ: "https://www.tokyometro.jp/index.html",

    京王電鉄: "https://www.keio.co.jp/unkou/unkou_pc.html",
  };

  return officialUrls[operatorName] || null;
}

function HomePage() {
  // ログイン中のユーザー名
  const [userName, setUserName] = useState("読み込み中");

  // 実際の天気データ
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState("");

  // Spring Bootから天気を取得
  useEffect(() => {
    let active = true;

    async function loadWeather() {
      try {
        const response = await fetch("http://localhost:8080/api/weather/my", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("天気情報の取得に失敗しました");
        }

        const data = await response.json();

        if (active) {
          setWeather(data);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setWeatherError("天気を取得できませんでした。");
        }
      }
    }

    loadWeather();

    return () => {
      active = false;
    };
  }, []);

  // MySQLから取得するユーザー設定
  const [preferences, setPreferences] = useState({
    prefecture: "",
    city: "",
    temperaturePreference: "普通",
    selectedRailwayLines: [],
  });

  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState("");

  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // ログイン中のユーザー名を取得
  useEffect(() => {
    let active = true;

    async function getUserName() {
      try {
        const response = await fetch("http://localhost:8080/api/auth/me", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("ユーザー情報の取得に失敗しました");
        }

        const data = await response.json();

        if (active) {
          setUserName(data.userName);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setUserName("取得エラー");
        }
      }
    }

    getUserName();

    return () => {
      active = false;
    };
  }, []);

  // MySQLからユーザー設定を取得
  useEffect(() => {
    let active = true;

    async function loadPreferences() {
      try {
        const response = await fetch(
          "http://localhost:8080/api/user-preferences",
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("ユーザー設定の取得に失敗しました");
        }

        const data = await response.json();

        if (active) {
          setPreferences({
            prefecture: data.prefecture || "",
            city: data.city || "",
            temperaturePreference: data.temperaturePreference || "普通",
            selectedRailwayLines: Array.isArray(data.selectedRailwayLines)
              ? data.selectedRailwayLines
              : [],
          });
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setSettingsError("ユーザー設定を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setSettingsLoading(false);
        }
      }
    }

    loadPreferences();

    return () => {
      active = false;
    };
  }, []);

  // ログアウト
  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      const tokenResponse = await fetch("http://localhost:8080/api/auth/csrf", {
        credentials: "include",
      });

      if (!tokenResponse.ok) {
        throw new Error("CSRFトークンの取得に失敗しました");
      }

      const csrf = await tokenResponse.json();

      const response = await fetch("http://localhost:8080/api/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: {
          [csrf.headerName]: csrf.token,
        },
      });

      if (!response.ok) {
        throw new Error("ログアウトに失敗しました");
      }

      navigate("/login", { replace: true });
    } catch (error) {
      console.error(error);
      setLogoutError("ログアウトに失敗しました。");
    } finally {
      setLoggingOut(false);
    }
  }

  // MySQLから取得した今日のリマインダー
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadReminders() {
      try {
        // 今日の日付を取得
        const now = new Date();

        const todayDate =
          `${now.getFullYear()}-` +
          `${String(now.getMonth() + 1).padStart(2, "0")}-` +
          `${String(now.getDate()).padStart(2, "0")}`;

        // MySQLに保存した今日の予定を取得
        const response = await fetch(
          `http://localhost:8080/api/schedules/${todayDate}`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("予定の取得に失敗しました");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("データ形式が正しくありません");
        }

        // リマインダーありの予定だけを取得
        const todayReminders = data
          .filter(
            (item) =>
              item.reminder === true &&
              typeof item.title === "string" &&
              item.title.trim() !== "",
          )
          .map((item) => ({
            time: item.scheduleTime?.slice(0, 5) || "",
            title: item.title,
          }))
          .sort((a, b) => a.time.localeCompare(b.time));

        if (active) {
          setReminders(todayReminders);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setReminders([]);
        }
      }
    }

    loadReminders();

    return () => {
      active = false;
    };
  }, []);

  // 今月のカレンダーを作る
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const days = Array.from({ length: firstDay + lastDate }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1,
  );

  // MySQLから取得した今月の家計簿集計
  const [monthlyTotals, setMonthlyTotals] = useState({
    income: 0,
    expense: 0,
    balance: 0,
  });

  const [financeLoading, setFinanceLoading] = useState(true);
  const [todayHealth, setTodayHealth] = useState(null);
  const [showHealth, setShowHealth] = useState(false);
  const [financeError, setFinanceError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMonthlyAccounts() {
      setFinanceLoading(true);
      setFinanceError("");

      try {
        const response = await fetch(
          `http://localhost:8080/api/accounts/month/${year}/${month + 1}`,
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

        let income = 0;
        let expense = 0;

        data.forEach((account) => {
          const amount = Number(account.amount);

          if (!Number.isFinite(amount) || amount <= 0) {
            return;
          }

          if (account.type === "収入") {
            income += amount;
          } else if (account.type === "支出") {
            expense += amount;
          }
        });

        if (active) {
          setMonthlyTotals({
            income,
            expense,
            balance: income - expense,
          });
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setFinanceError("家計簿を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setFinanceLoading(false);
        }
      }
    }

    loadMonthlyAccounts();

    return () => {
      active = false;
    };
  }, [year, month]);
  // 今日の体重・体脂肪率を取得
  useEffect(() => {
    let active = true;

    async function loadTodayHealth() {
      const now = new Date();
      const todayDate =
        `${now.getFullYear()}-` +
        `${String(now.getMonth() + 1).padStart(2, "0")}-` +
        `${String(now.getDate()).padStart(2, "0")}`;

      try {
        const response = await fetch(
          `http://localhost:8080/api/health/${todayDate}`,
          { credentials: "include" },
        );

        if (!response.ok) {
          throw new Error("体重・体脂肪率の取得に失敗しました。");
        }

        const data = await response.json();

        if (active) {
          setTodayHealth(data);
        }
      } catch (error) {
        console.error(error);
      }
    }

    loadTodayHealth();

    return () => {
      active = false;
    };
  }, []);
  // 設定された地域の表示
  const locationText =
    preferences.prefecture && preferences.city
      ? `${preferences.prefecture}${preferences.city}`
      : "未設定";

  return (
    <div className="home-page">
      <header className="home-header">
        <h1>MyLife</h1>

        <div className="home-nav">
          <Link to="/settings">ユーザー設定</Link>

          <button type="button" onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? "ログアウト中..." : "ログアウト"}
          </button>
        </div>
      </header>

      {logoutError && <p role="alert">{logoutError}</p>}

      <h2>ようこそ、{userName}さん！</h2>

      {settingsError && <p role="alert">{settingsError}</p>}

      {/* 今日のリマインダー */}
      {reminders.length > 0 && (
        <section className="home-card">
          <h3>今日のリマインダー</h3>

          {reminders.map((item, index) => (
            <p key={index}>
              {item.time} - {item.title}
            </p>
          ))}
        </section>
      )}

      <main className="home-grid">
        <div className="home-left">
          {/* 今日の天気 */}
          <section className="home-card">
            <h3>今日の天気</h3>

            <p>
              地域：
              {settingsLoading
                ? "読み込み中..."
                : settingsError
                  ? "取得できませんでした"
                  : locationText}
            </p>

            {weatherError ? (
              <p>{weatherError}</p>
            ) : weather === null ? (
              <p>天気情報を読み込み中...</p>
            ) : (
              <>
                <p>
                  現在の天気：
                  {getWeatherInfo(weather.current.weather_code).icon}{" "}
                  {getWeatherInfo(weather.current.weather_code).text}
                </p>

                <p>現在の気温：{weather.current.temperature_2m}℃</p>

                <p>最高気温：{weather.daily.temperature_2m_max[0]}℃</p>

                <p>最低気温：{weather.daily.temperature_2m_min[0]}℃</p>

                <p>湿度：{weather.current.relative_humidity_2m}%</p>

                <h4>時間別の天気・降水確率</h4>

                <div className="home-hourly-grid">
                  {[8, 12, 15, 18, 21].map((hour) => {
                    const timeText = `T${String(hour).padStart(2, "0")}:00`;

                    const index =
                      weather.hourly?.time?.findIndex((time) =>
                        time.endsWith(timeText),
                      ) ?? -1;

                    const code =
                      index >= 0 ? weather.hourly.weather_code[index] : null;

                    const rain =
                      index >= 0
                        ? weather.hourly.precipitation_probability[index]
                        : null;

                    const info = getWeatherInfo(code);

                    return (
                      <div className="home-hourly-item" key={hour}>
                        <div>{hour}時</div>

                        <div className="home-weather-icon">{info.icon}</div>

                        <div className="home-weather-label">{info.text}</div>

                        <div className="home-rain">
                          {rain == null ? "—" : `${rain}%`}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="home-weather-source">予報データ：Open-Meteo</p>
              </>
            )}
          </section>

          {/* おすすめの服装 */}
          <section className="home-card">
            <h3>おすすめの服装</h3>

            {weatherError ? (
              <p>天気情報を取得できないため、服装を提案できません。</p>
            ) : weather === null || settingsLoading ? (
              <p>おすすめの服装を計算中...</p>
            ) : settingsError ? (
              <p>ユーザー設定を取得できませんでした。</p>
            ) : (
              (() => {
                const clothing = getClothingSuggestion(
                  weather,
                  preferences.temperaturePreference,
                );

                if (!clothing) {
                  return <p>服装を判定できませんでした。</p>;
                }

                return (
                  <>
                    <p>👕 トップス：{clothing.tops}</p>

                    <p>🧥 羽織り：{clothing.outer}</p>

                    <p>👖 ボトムス：{clothing.bottoms}</p>

                    <p>💡 {clothing.advice}</p>
                  </>
                );
              })()
            )}
          </section>

          {/* 鉄道運行情報 */}
          <section className="home-card">
            <h3>運行情報</h3>

            {settingsLoading ? (
              <p>読み込み中...</p>
            ) : settingsError ? (
              <p>路線情報を取得できませんでした。</p>
            ) : preferences.selectedRailwayLines.length === 0 ? (
              <p>登録されている路線はありません。</p>
            ) : (
              preferences.selectedRailwayLines.map((line) => {
                const officialUrl = getRailwayOfficialUrl(
                  line.operatorName,
                  line.lineName,
                );

                return (
                  <p key={line.railwayLineId}>
                    🚃 {line.lineName}（{line.prefecture}）：
                    {officialUrl ? (
                      <a
                        href={officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        公式運行情報を確認
                      </a>
                    ) : (
                      <span>公式リンク未登録</span>
                    )}
                  </p>
                );
              })
            )}

            <Link className="home-link" to="/settings">
              利用路線を設定する
            </Link>
          </section>
        </div>

        <div className="home-right">
          {/* カレンダー */}
          <section className="home-card">
            <h3>カレンダー</h3>

            <h4>
              {year}年{month + 1}月
            </h4>

            <div className="calendar-grid">
              {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
                <div className="calendar-week" key={day}>
                  {day}
                </div>
              ))}

              {days.map((day, index) => {
                if (day === null) {
                  return <div key={index} />;
                }

                const date =
                  `${year}-` +
                  `${String(month + 1).padStart(2, "0")}-` +
                  `${String(day).padStart(2, "0")}`;

                return (
                  <Link
                    key={index}
                    to={`/calendar/${date}`}
                    className={
                      day === today.getDate()
                        ? "calendar-day today"
                        : "calendar-day"
                    }
                  >
                    {day}
                  </Link>
                );
              })}
            </div>

            <Link className="home-link" to="/calendar">
              カレンダーを開く
            </Link>
          </section>
          {/* 今月の家計簿 */}
          <section className="home-card">
            <h3>今月の家計簿</h3>

            {financeLoading ? (
              <p>家計簿を読み込み中...</p>
            ) : financeError ? (
              <p role="alert">{financeError}</p>
            ) : (
              <>
                <p>収入：{monthlyTotals.income.toLocaleString()}円</p>
                <p>支出：{monthlyTotals.expense.toLocaleString()}円</p>
                <p>
                  収支：
                  {monthlyTotals.balance >= 0 ? "＋" : "－"}
                  {Math.abs(monthlyTotals.balance).toLocaleString()}円
                </p>
              </>
            )}

            <Link className="home-link" to="/finance">
              家計簿一覧へ
            </Link>
          </section>
          {/* 今日の体重・体脂肪率 */}
          <section className="home-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "15px",
              }}
            >
              <h3 style={{ margin: 0 }}>今日の体重・体脂肪率</h3>

              <button
                type="button"
                className="home-health-toggle"
                onClick={() => setShowHealth(!showHealth)}
              >
                {showHealth ? "非表示" : "表示"}
              </button>
            </div>

            <p>
              体重：
              {todayHealth?.weightKg == null
                ? "未登録"
                : showHealth
                  ? `${todayHealth.weightKg} kg`
                  : "••••"}
            </p>

            <p>
              体脂肪率：
              {todayHealth?.bodyFatPercent == null
                ? "未登録"
                : showHealth
                  ? `${todayHealth.bodyFatPercent} %`
                  : "••••"}
            </p>
            <Link className="home-link" to="/health-history">
              記録一覧・グラフを見る
            </Link>
          </section>
        </div>
      </main>
    </div>
  );
}

export default HomePage;
