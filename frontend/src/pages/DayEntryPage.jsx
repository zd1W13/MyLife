import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import "./DayEntryPage.css";

// 入力欄の初期値
const newSchedule = () => ({
  time: "",
  title: "",
  reminder: false,
});

const newAccount = () => ({
  type: "支出",
  category: "",
  detail: "",
  amount: "",
});

const newHealth = () => ({
  temperature: "",
  weightKg: "",
  bodyFatPercent: "",
  mood: "",
  condition: "",
  note: "",
});

// 入力画面の初期データ
function getInitialData() {
  return {
    schedules: [],
    accounts: [],
    health: null,
    diary: "",
  };
}

function DayEntryPage() {
  const { date } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => {
    const initial = getInitialData();

    return {
      schedules: initial.schedules.length ? initial.schedules : [newSchedule()],
      accounts: initial.accounts.length ? initial.accounts : [newAccount()],
      health: initial.health || newHealth(),
      diary: initial.diary || "",
    };
  });

  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);

  // MySQLから指定した日付の予定を取得
  useEffect(() => {
    let active = true;

    async function loadSchedules() {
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

        if (!active) return;

        const schedules = data.map((item) => ({
          time: item.scheduleTime.slice(0, 5),
          title: item.title,
          reminder: item.reminder === true,
        }));

        // 予定だけMySQLの内容に更新する
        setForm((prev) => ({
          ...prev,
          schedules: schedules.length > 0 ? schedules : [newSchedule()],
        }));
      } catch (error) {
        console.error(error);

        if (active) {
          setError("予定を読み込めませんでした。");
        }
      }
    }

    loadSchedules();

    return () => {
      active = false;
    };
  }, [date]);

  // MySQLから指定した日付の家計簿を取得
  useEffect(() => {
    let active = true;

    async function loadAccounts() {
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

        // MySQLのデータを入力画面用に変換
        const accounts = data.map((item) => ({
          type: item.type,
          category: item.category,
          detail: item.detail || "",
          amount: String(item.amount),
        }));

        if (active) {
          setForm((prev) => ({
            ...prev,
            accounts: accounts.length > 0 ? accounts : [newAccount()],
          }));
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setError("家計簿を読み込めませんでした。");
        }
      }
    }

    loadAccounts();

    return () => {
      active = false;
    };
  }, [date]);

  // MySQLから指定した日付の体調記録を取得
  useEffect(() => {
    let active = true;

    async function loadHealth() {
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

        // MySQLのデータを入力画面用に変換
        const health = {
          temperature: data.temperature == null ? "" : String(data.temperature),
          weightKg: data.weightKg == null ? "" : String(data.weightKg),
          bodyFatPercent:
            data.bodyFatPercent == null ? "" : String(data.bodyFatPercent),
          mood: data.mood || "",
          condition: data.condition || "",
          note: data.note || "",
        };

        if (active) {
          setForm((prev) => ({
            ...prev,
            health,
          }));
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setError("体調記録を読み込めませんでした。");
        }
      }
    }

    loadHealth();

    return () => {
      active = false;
    };
  }, [date]);

  // MySQLから指定した日付の日記を取得
  useEffect(() => {
    let active = true;

    async function loadDiary() {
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
          setForm((prev) => ({
            ...prev,
            diary: data.content ?? "",
          }));
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setError("日記を読み込めませんでした。");
        }
      }
    }

    loadDiary();

    return () => {
      active = false;
    };
  }, [date]);

  const selectedDate = new Date(`${date}T00:00:00`);
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const dateTitle =
    `${selectedDate.getFullYear()}年` +
    `${selectedDate.getMonth() + 1}月` +
    `${selectedDate.getDate()}日` +
    `（${weekdays[selectedDate.getDay()]}）`;

  // 予定・家計簿の入力内容を変更
  function updateRow(group, index, field, value) {
    setForm((prev) => ({
      ...prev,
      [group]: prev[group].map((row, i) =>
        i === index
          ? {
              ...row,
              [field]: value,
              ...(group === "accounts" && field === "type"
                ? { category: "" }
                : {}),
            }
          : row,
      ),
    }));
  }

  // 「＋」で入力行を追加
  function addRow(group) {
    const empty = group === "schedules" ? newSchedule() : newAccount();

    setForm((prev) => ({
      ...prev,
      [group]: [...prev[group], empty],
    }));
  }

  // 指定した行を削除
  function removeRow(group, index) {
    setForm((prev) => ({
      ...prev,
      [group]: prev[group].filter((_, i) => i !== index),
    }));
  }

  // 体調の入力内容を変更

  function updateHealth(field, value) {
    setForm((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        [field]: field === "note" ? value.slice(0, 50) : value,
      },
    }));
  }

  // 保存処理
  async function handleSave(event) {
    event.preventDefault();
    setError("");

    // 空欄の予定行は登録対象から外す
    const schedules = form.schedules.filter(
      (row) => row.time || row.title.trim(),
    );

    for (const row of schedules) {
      if (!row.time || !row.title.trim()) {
        setError("予定の時間と予定名を両方入力してください。");
        return;
      }

      if (row.title.length > 10) {
        setError("予定名は10文字以内で入力してください。");
        return;
      }
    }

    // 空欄の家計簿行は登録対象から外す
    const accounts = form.accounts.filter(
      (row) => row.category || row.detail.trim() || row.amount !== "",
    );

    for (const row of accounts) {
      if (!row.category) {
        setError("家計簿の項目を選択してください。");
        return;
      }

      if (row.detail.length > 10) {
        setError("詳細は10文字以内で入力してください。");
        return;
      }

      const amount = Number(row.amount);

      if (row.amount === "" || !Number.isInteger(amount) || amount < 1) {
        setError("金額は1円以上の整数で入力してください。");
        return;
      }
    }

    if (form.health.note.length > 50) {
      setError("体調メモは50文字以内で入力してください。");
      return;
    }

    if (form.diary.length > 1000) {
      setError("日記は1,000文字以内で入力してください。");
      return;
    }

    const hasHealth = Object.values(form.health).some(
      (value) => String(value).trim() !== "",
    );

    const data = {
      schedules,
      accounts: accounts.map((row) => ({
        ...row,
        amount: Number(row.amount),
      })),
      health: hasHealth ? form.health : null,
      diary: form.diary,
    };

    // 保存開始
    setSaving(true);

    try {
      // CSRFトークンを取得
      const csrfResponse = await fetch("http://localhost:8080/api/auth/csrf", {
        credentials: "include",
      });

      if (!csrfResponse.ok) {
        throw new Error("セキュリティ情報を取得できませんでした。");
      }

      const csrf = await csrfResponse.json();

      // 体温をMySQL保存用の形式に変換
      const temperatureText = String(form.health.temperature ?? "").trim();

      const healthPayload = {
        temperature: temperatureText === "" ? null : Number(temperatureText),
        weightKg:
          form.health.weightKg === "" ? null : Number(form.health.weightKg),
        bodyFatPercent:
          form.health.bodyFatPercent === ""
            ? null
            : Number(form.health.bodyFatPercent),
        mood: form.health.mood || null,
        condition: form.health.condition || null,
        note: form.health.note || null,
      };

      // 4つのデータを1つにまとめる
      const requestBody = {
        schedules: data.schedules.map((row) => ({
          scheduleTime: row.time,
          title: row.title.trim(),
          reminder: Boolean(row.reminder),
        })),
        accounts: data.accounts,
        health: healthPayload,
        diary: {
          content: data.diary,
        },
      };

      // 1日分をまとめてMySQLに保存
      const response = await fetch(`http://localhost:8080/api/day/${date}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          [csrf.headerName]: csrf.token,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(errorData.message || "保存に失敗しました。");
      }

      // 保存成功後、日付詳細画面へ移動
      navigate(`/calendar/${date}`);
    } catch (error) {
      console.error(error);
      setError(error.message || "保存に失敗しました。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="day-entry-page">
      <h1>カレンダー登録・編集画面</h1>
      <p className="day-entry-date">{dateTitle}</p>

      <form onSubmit={handleSave} noValidate>
        {/* ① 予定登録・編集 */}
        <section className="day-entry-card">
          <h2>予定</h2>

          {form.schedules.map((row, index) => (
            <div className="day-entry-schedule-row" key={index}>
              <label>
                時間
                <input
                  type="time"
                  value={row.time}
                  onChange={(e) =>
                    updateRow("schedules", index, "time", e.target.value)
                  }
                />
              </label>

              <label>
                予定名
                <input
                  type="text"
                  maxLength={10}
                  value={row.title}
                  onChange={(e) =>
                    updateRow("schedules", index, "title", e.target.value)
                  }
                />
              </label>

              <label className="day-entry-reminder">
                <span>リマインダー</span>
                <span>
                  <input
                    type="checkbox"
                    checked={row.reminder}
                    onChange={(e) =>
                      updateRow(
                        "schedules",
                        index,
                        "reminder",
                        e.target.checked,
                      )
                    }
                  />
                  あり
                </span>
              </label>

              <button
                type="button"
                className="day-entry-delete"
                onClick={() => removeRow("schedules", index)}
              >
                削除
              </button>
            </div>
          ))}

          <button
            type="button"
            className="day-entry-add"
            onClick={() => addRow("schedules")}
          >
            ＋ 予定を追加
          </button>
        </section>

        {/* ② 家計簿登録・編集 */}
        <section className="day-entry-card">
          <h2>家計簿</h2>

          {form.accounts.map((row, index) => {
            const categories =
              row.type === "収入"
                ? ["給与", "副収入", "その他"]
                : [
                    "食費",
                    "日用品",
                    "交通費",
                    "住居費",
                    "光熱費",
                    "医療費",
                    "娯楽",
                    "その他",
                  ];

            return (
              <div className="day-entry-account-row" key={index}>
                <label>
                  収支
                  <select
                    value={row.type}
                    onChange={(e) =>
                      updateRow("accounts", index, "type", e.target.value)
                    }
                  >
                    <option value="収入">収入</option>
                    <option value="支出">支出</option>
                  </select>
                </label>

                <label>
                  項目
                  <select
                    value={row.category}
                    onChange={(e) =>
                      updateRow("accounts", index, "category", e.target.value)
                    }
                  >
                    <option value="">選択</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  詳細
                  <input
                    type="text"
                    maxLength={10}
                    value={row.detail}
                    onChange={(e) =>
                      updateRow("accounts", index, "detail", e.target.value)
                    }
                  />
                </label>

                <label>
                  金額
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={row.amount}
                    onChange={(e) =>
                      updateRow("accounts", index, "amount", e.target.value)
                    }
                  />
                </label>

                <button
                  type="button"
                  className="day-entry-delete"
                  onClick={() => removeRow("accounts", index)}
                >
                  削除
                </button>
              </div>
            );
          })}

          <button
            type="button"
            className="day-entry-add"
            onClick={() => addRow("accounts")}
          >
            ＋ 家計簿を追加
          </button>
        </section>

        {/* ③ 体調登録・編集 */}
        <section className="day-entry-card">
          <h2>体調</h2>

          <label className="day-entry-temperature">
            体温（℃）
            <input
              type="number"
              step="0.1"
              placeholder="例：36.5"
              value={form.health.temperature}
              onChange={(e) => updateHealth("temperature", e.target.value)}
            />
          </label>
          <label className="day-entry-temperature">
            体重（kg）
            <input
              type="number"
              min="0.01"
              max="500"
              step="0.01"
              placeholder="例：65.50"
              value={form.health.weightKg}
              onChange={(e) => updateHealth("weightKg", e.target.value)}
            />
          </label>

          <label className="day-entry-temperature">
            体脂肪率（%）
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              placeholder="例：32.5"
              value={form.health.bodyFatPercent}
              onChange={(e) => updateHealth("bodyFatPercent", e.target.value)}
            />
          </label>
          <div className="day-entry-radio-group">
            <p>気分</p>

            <label>
              <input
                type="radio"
                name="mood"
                checked={form.health.mood === ""}
                onChange={() => updateHealth("mood", "")}
              />
              未選択
            </label>

            {["良好", "普通", "不調"].map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="mood"
                  checked={form.health.mood === value}
                  onChange={() => updateHealth("mood", value)}
                />
                {value}
              </label>
            ))}
          </div>

          <div className="day-entry-radio-group">
            <p>体の調子</p>

            <label>
              <input
                type="radio"
                name="condition"
                checked={form.health.condition === ""}
                onChange={() => updateHealth("condition", "")}
              />
              未選択
            </label>

            {["良好", "普通", "不調"].map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="condition"
                  checked={form.health.condition === value}
                  onChange={() => updateHealth("condition", value)}
                />
                {value}
              </label>
            ))}
          </div>

          <label className="day-entry-note">
            体調メモ（50文字以内）
            <input
              type="text"
              maxLength={50}
              placeholder="例：頭痛"
              value={form.health.note}
              onChange={(e) => updateHealth("note", e.target.value)}
            />
          </label>
        </section>

        {/* ④ 日記登録・編集 */}
        <section className="day-entry-card">
          <h2>日記</h2>

          <textarea
            rows={6}
            maxLength={1000}
            placeholder="今日のできごとを書いてください"
            value={form.diary}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                diary: e.target.value,
              }))
            }
          />

          <p className="day-entry-count">{form.diary.length} / 1,000文字</p>
        </section>

        {error && (
          <p className="day-entry-error" role="alert">
            {error}
          </p>
        )}

        {/* ⑤ ⑥ */}
        <div className="day-entry-actions">
          <button type="submit" className="day-entry-save" disabled={saving}>
            {saving ? "保存中..." : "保存"}
          </button>

          <Link to={`/calendar/${date}`} className="day-entry-back">
            戻る
          </Link>
        </div>
      </form>
    </div>
  );
}

export default DayEntryPage;
