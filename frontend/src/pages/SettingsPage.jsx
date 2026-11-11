import { useState, useEffect } from "react";
import { Link } from "react-router";
import "./SettingsPage.css";

function SettingsPage() {
  // 天気表示地域
  const [prefecture, setPrefecture] = useState("");
  const [city, setCity] = useState("");

  // 服装の好み
  const [preference, setPreference] = useState("普通");

  // 路線を検索する都道府県
  const [railwayPrefecture, setRailwayPrefecture] = useState("");
  const [railwaySearch, setRailwaySearch] = useState("");
  // MySQLから取得した路線一覧
  const [railwayLines, setRailwayLines] = useState([]);

  // 選択済みの路線（都道府県を変更しても残す）
  const [selectedLines, setSelectedLines] = useState([]);

  const [message, setMessage] = useState("");

  // 全国の都道府県・市区町村一覧
  const [cityOptions, setCityOptions] = useState({});

  // Geoloniaから全国の住所データを取得
  useEffect(() => {
    let active = true;

    async function loadCities() {
      try {
        const response = await fetch(
          "https://geolonia.github.io/japanese-addresses/api/ja.json",
        );

        if (!response.ok) {
          throw new Error("住所データの取得に失敗しました。");
        }

        const data = await response.json();

        if (active) {
          setCityOptions(data);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setMessage("全国の住所データを取得できませんでした。");
        }
      }
    }

    loadCities();

    return () => {
      active = false;
    };
  }, []);

  // 画面を開いたときにMySQLから設定を取得
  useEffect(() => {
    async function loadPreferences() {
      try {
        const response = await fetch(
          "http://localhost:8080/api/user-preferences",
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("設定の取得に失敗しました");
        }

        const data = await response.json();

        setPrefecture(data.prefecture || "");
        setCity(data.city || "");
        setPreference(data.temperaturePreference || "普通");
        setSelectedLines(data.selectedRailwayLines || []);
      } catch (error) {
        console.error(error);
        setMessage("ユーザー設定を読み込めませんでした。");
      }
    }

    loadPreferences();
  }, []);

  // 天気表示地域の変更
  function handlePrefectureChange(event) {
    setPrefecture(event.target.value);
    setCity("");
    setMessage("");
  }

  // 路線検索用の都道府県を変更
  async function handleRailwayPrefectureChange(event) {
    const selectedPrefecture = event.target.value;

    setRailwayPrefecture(selectedPrefecture);
    setRailwayLines([]);
    setMessage("");

    if (!selectedPrefecture) {
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8080/api/railway-lines?prefecture=" +
          encodeURIComponent(selectedPrefecture),
        {
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("路線情報の取得に失敗しました");
      }

      const data = await response.json();
      setRailwayLines(data);
    } catch (error) {
      console.error(error);
      setMessage("鉄道路線を取得できませんでした。");
    }
  }

  // 路線の選択・解除
  function handleLineChange(event) {
    const lineId = Number(event.target.value);
    const checked = event.target.checked;

    const line = railwayLines.find((item) => item.railwayLineId === lineId);

    if (!line) {
      return;
    }

    setSelectedLines((prev) => {
      if (checked) {
        // すでに選択済みなら追加しない
        if (prev.some((item) => item.railwayLineId === lineId)) {
          return prev;
        }

        return [...prev, line];
      }

      return prev.filter((item) => item.railwayLineId !== lineId);
    });
  }

  // 選択済み一覧から削除
  function removeSelectedLine(lineId) {
    setSelectedLines((prev) =>
      prev.filter((item) => item.railwayLineId !== lineId),
    );
  }

  // ユーザー設定をMySQLに保存
  async function handleSave(event) {
    event.preventDefault();
    setMessage("");

    try {
      // CSRFトークンを取得
      const csrfResponse = await fetch("http://localhost:8080/api/auth/csrf", {
        credentials: "include",
      });

      if (!csrfResponse.ok) {
        throw new Error("セキュリティ情報の取得に失敗しました");
      }

      const csrfData = await csrfResponse.json();

      // ユーザー設定を保存
      const response = await fetch(
        "http://localhost:8080/api/user-preferences",
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": csrfData.token,
          },

          body: JSON.stringify({
            prefecture: prefecture,
            city: city,
            temperaturePreference: preference,
            railwayLineIds: selectedLines.map((line) => line.railwayLineId),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "保存に失敗しました");
      }

      setMessage("ユーザー設定を保存しました！");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "保存に失敗しました。");
    }
  }

  return (
    <div className="settings-page">
      <h1>MyLife</h1>

      <div className="settings-card">
        <h2>ユーザー設定</h2>

        <form onSubmit={handleSave}>
          {/* ① ② 天気表示地域 */}
          <h3>天気表示地域</h3>

          <div className="settings-field">
            <label htmlFor="prefecture">都道府県</label>

            <select
              id="prefecture"
              value={prefecture}
              onChange={handlePrefectureChange}
              required
            >
              <option value="">選択してください</option>
              {city && !(cityOptions[prefecture] || []).includes(city) && (
                <option value={city}>{city}（登録済み）</option>
              )}
              {Object.keys(cityOptions).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="settings-field">
            <label htmlFor="city">市区町村</label>

            <select
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={!prefecture}
              required
            >
              <option value="">選択してください</option>

              {(cityOptions[prefecture] || []).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* ③ 服装の好み */}
          <h3>服装の好み</h3>

          <div className="settings-options">
            {["暑がり", "普通", "寒がり"].map((type) => (
              <label key={type}>
                <input
                  type="radio"
                  name="preference"
                  value={type}
                  checked={preference === type}
                  onChange={(e) => setPreference(e.target.value)}
                />
                {type}
              </label>
            ))}
          </div>

          {/* ④ 鉄道運行情報 */}
          <h3>鉄道運行情報</h3>

          <p className="settings-hint">よく利用する路線（複数選択可）</p>

          <div className="settings-field">
            <label htmlFor="railwayPrefecture">路線を探す都道府県</label>

            <select
              id="railwayPrefecture"
              value={railwayPrefecture}
              onChange={handleRailwayPrefectureChange}
            >
              <option value="">選択してください</option>

              {Object.keys(cityOptions).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="settings-field">
            <label htmlFor="railwaySearch">路線名で検索</label>

            <input
              id="railwaySearch"
              type="text"
              placeholder="例：京成、中央、山手"
              value={railwaySearch}
              onChange={(e) => setRailwaySearch(e.target.value)}
            />
          </div>
          <div className="settings-lines">
            {railwayLines
              .filter((line) =>
                `${line.lineName} ${line.operatorName}`
                  .toLowerCase()
                  .includes(railwaySearch.trim().toLowerCase()),
              )
              .map((line) => (
                <label key={line.railwayLineId}>
                  <input
                    type="checkbox"
                    value={line.railwayLineId}
                    checked={selectedLines.some(
                      (item) => item.railwayLineId === line.railwayLineId,
                    )}
                    onChange={handleLineChange}
                  />
                  {line.lineName}（{line.operatorName}）
                </label>
              ))}
          </div>

          {/* 選択した路線の一覧 */}
          <div className="settings-selected">
            <h4>選択済みの路線</h4>

            {selectedLines.length === 0 ? (
              <p>まだ路線を選択していません。</p>
            ) : (
              <div className="settings-selected-list">
                {selectedLines.map((line) => (
                  <div
                    key={line.railwayLineId}
                    className="settings-selected-item"
                  >
                    <span>
                      {line.lineName}（{line.prefecture}）
                    </span>

                    <button
                      type="button"
                      onClick={() => removeSelectedLine(line.railwayLineId)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ⑤ ⑥ 保存・戻る */}
          <div className="settings-actions">
            <button type="submit" className="settings-save">
              保存
            </button>

            <Link to="/" className="settings-back">
              TOPへ戻る
            </Link>
          </div>

          {message && <p className="settings-message">{message}</p>}
        </form>
      </div>
    </div>
  );
}

export default SettingsPage;
