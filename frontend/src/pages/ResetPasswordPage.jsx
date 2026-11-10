import { useState } from "react";
import { Link } from "react-router";

function ResetPasswordPage() {
  const [userName, setUserName] = useState("");
  const [loginId, setLoginId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // パスワード再設定
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    // 入力チェック
    if (newPassword !== confirmPassword) {
      setError("確認用パスワードが一致しません。");
      return;
    }

    setLoading(true);

    try {
      // Spring Bootに再設定を依頼
      const response = await fetch(
        "http://localhost:8080/api/auth/reset-password",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userName: userName.trim(),
            loginId: loginId.trim(),
            newPassword,
            confirmPassword,
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "パスワードの再設定に失敗しました。");
      }

      // 成功メッセージ
      setSuccess("パスワードを再設定しました。");

      // パスワード入力欄をクリア
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error(error);
      setError(error.message || "パスワードの再設定に失敗しました。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <h1>MyLife</h1>
      <h2>パスワード再設定</h2>

      {success ? (
        <div>
          <p role="status">{success}</p>

          <p>新しいパスワードでログインしてください。</p>

          <Link to="/login">ログイン画面へ</Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit}>
            <div>
              <label htmlFor="userName">ユーザー名</label>
              <input
                type="text"
                id="userName"
                maxLength={30}
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="loginId">ログインID</label>
              <input
                type="text"
                id="loginId"
                minLength={8}
                maxLength={20}
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="newPassword">新しいパスワード</label>
              <input
                type="password"
                id="newPassword"
                minLength={8}
                maxLength={20}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="confirmPassword">
                新しいパスワード（確認用）
              </label>
              <input
                type="password"
                id="confirmPassword"
                minLength={8}
                maxLength={20}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p role="alert" className="login-error">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "再設定中..." : "パスワードを再設定"}
            </button>
          </form>

          <p>
            <Link to="/login">ログイン画面に戻る</Link>
          </p>
        </>
      )}
    </div>
  );
}

export default ResetPasswordPage;
