import { useState } from "react";
import { Link, useNavigate } from "react-router";

function RegisterPage() {
  const navigate = useNavigate();

  // 入力内容を保存する
  const [userName, setUserName] = useState("");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // エラーメッセージ
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 登録ボタンを押したときの処理
  async function handleRegister(event) {
    event.preventDefault();
    setError("");

    // パスワードの一致確認
    if (password !== confirmPassword) {
      setError("パスワードが一致しません。");
      return;
    }

    setLoading(true);

    try {
      // Spring Bootに登録情報を送る
      const response = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userName: userName.trim(),
          loginId: loginId.trim(),
          password: password,
          confirmPassword: confirmPassword,
        }),
      });

      const data = await response.json();

      // 登録に失敗した場合
      if (!response.ok) {
        setError(data.message || "登録に失敗しました。");
        return;
      }

      // 登録成功
      alert("ユーザー登録が完了しました！");

      // ログイン画面へ移動
      navigate("/login");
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
      <h2>ユーザー登録</h2>

      <form onSubmit={handleRegister}>
        <div>
          <label htmlFor="userName">ユーザー名</label>
          <input
            type="text"
            id="userName"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            maxLength={30}
            required
          />
        </div>

        <div>
          <label htmlFor="loginId">ログインID（8〜20文字）</label>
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
          <label htmlFor="password">パスワード（8〜20文字）</label>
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

        <div>
          <label htmlFor="confirmPassword">パスワード（確認用）</label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            maxLength={20}
            required
          />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "登録中..." : "登録する"}
        </button>
      </form>

      <p>
        <Link to="/login">ログイン画面へ戻る</Link>
      </p>
    </div>
  );
}

export default RegisterPage;
