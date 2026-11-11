import { useEffect, useState } from "react";

import { Link } from "react-router";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function HealthHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // MySQLから体重・体脂肪率の記録一覧を取得
  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const response = await fetch(
          "http://localhost:8080/api/health/history",
          { credentials: "include" },
        );

        if (!response.ok) {
          throw new Error("記録の取得に失敗しました。");
        }

        const data = await response.json();

        if (active) {
          setHistory(data);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setError("記録を読み込めませんでした。");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <h1>体重・体脂肪率の記録</h1>

      <div
        style={{
          background: "white",
          borderRadius: "20px",
          padding: "32px",
          boxShadow: "0 8px 24px rgba(112, 126, 190, 0.15)",
        }}
      >
        {/* 体重の推移グラフ */}
        {!loading && !error && history.length > 0 && (
          <div
            style={{ width: "min(700px, 90vw)", height: 450, marginBottom: 24 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingLeft: "65px",
                paddingRight: "58px",
                color: "#6578b2",
                fontWeight: "bold",
                fontSize: "14px",
              }}
            >
              <span>kg</span>
              <span>%</span>
            </div>

            <ResponsiveContainer width="100%" height="95%">
              <LineChart
                margin={{ top: 20 }}
                data={[...history].reverse().map((item) => ({
                  date: item.recordDate,
                  weight: item.weightKg == null ? null : Number(item.weightKg),
                  bodyFat:
                    item.bodyFatPercent == null
                      ? null
                      : Number(item.bodyFatPercent),
                }))}
              >
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => value.slice(5).replace("-", "/")}
                />
                <YAxis
                  yAxisId="weight"
                  orientation="left"
                  domain={[40, 100]}
                  ticks={[40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100]}
                  interval={0}
                />

                <YAxis
                  yAxisId="bodyFat"
                  orientation="right"
                  domain={[15, 50]}
                  ticks={[15, 20, 25, 30, 35, 40, 45, 50]}
                />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="weight"
                  type="monotone"
                  dataKey="weight"
                  name="体重（kg）"
                  stroke="#6578b2"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="bodyFat"
                  type="monotone"
                  dataKey="bodyFat"
                  name="体脂肪率（%）"
                  stroke="#b38bd4"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {loading ? (
          <p>読み込み中...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : history.length === 0 ? (
          <p>まだ記録がありません。</p>
        ) : (
          <></>
        )}

        <Link to="/" className="home-link">
          TOPに戻る
        </Link>
      </div>
    </div>
  );
}

export default HealthHistoryPage;
