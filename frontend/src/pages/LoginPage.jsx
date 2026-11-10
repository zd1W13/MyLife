import { useState } from "react";
import { Link, useNavigate } from "react-router";

function LoginPage() {
  const navigate = useNavigate();

  // 入力された情報を管理する
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");

  // エラー・通信中の状態
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ログインボタンを押したときの処理
  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Spring Bootにログイン情報を送信
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          loginId: loginId,
          password: password,
        }),
      });

      const data = await response.json();

      // ログイン情報が一致しなかった場合
      if (!response.ok) {
        setError(
          data.message || "ログインIDまたはパスワードが正しくありません。",
        );
        return;
      }

      // 照合成功：現段階ではTOPへ仮移動
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("サーバーに接続できませんでした。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <h1>MyLife</h1>
      <h2>ログイン</h2>

      <form onSubmit={handleLogin}>
        <div>
          <label htmlFor="loginId">ログインID</label>
          <input
            type="text"
            id="loginId"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            minLength={8}
            maxLength={20}
            required
          />
        </div>

        <div>
          <label htmlFor="password">パスワード</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            maxLength={20}
            required
          />
        </div>

        {error && (
          <p style={{ color: "red" }} role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "確認中..." : "ログイン"}
        </button>
      </form>

      <p>
        <Link to="/register">ユーザー登録</Link>
      </p>

      <p>
        <Link to="/reset-password">パスワードを忘れた方はこちら</Link>
      </p>
    </div>
  );
}

export default LoginPage;
