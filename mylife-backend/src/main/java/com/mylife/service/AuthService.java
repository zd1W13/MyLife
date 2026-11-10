
package com.mylife.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.mylife.domain.User;
import com.mylife.mapper.UserMapper;

@Service
public class AuthService {

	private final UserMapper userMapper;

	// パスワードを安全にハッシュ化する
	private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

	// コンストラクタ
	public AuthService(UserMapper userMapper) {
		this.userMapper = userMapper;
	}

	// ユーザー登録
	public void register(String userName, String loginId, String password) {

		// ユーザー名チェック
		if (userName == null || userName.isBlank()
				|| userName.length() > 30) {
			throw new IllegalArgumentException("ユーザー名は30文字以内で入力してください。");
		}

		// ログインIDの文字数チェック
		if (loginId == null || loginId.length() < 8
				|| loginId.length() > 20) {
			throw new IllegalArgumentException("ログインIDは8〜20文字で入力してください。");
		}

		// パスワードの文字数チェック
		if (password == null || password.length() < 8
				|| password.length() > 20) {
			throw new IllegalArgumentException("パスワードは8〜20文字で入力してください。");
		}

		// ログインIDの重複確認
		User existingUser = userMapper.findByLoginId(loginId);

		if (existingUser != null) {
			throw new IllegalArgumentException("このログインIDは既に使用されています。");
		}

		// 登録するユーザー情報を作成
		User user = new User();

		user.setUserName(userName);
		user.setLoginId(loginId);

		// パスワードをハッシュ化
		user.setPasswordHash(passwordEncoder.encode(password));

		// MySQLに登録
		userMapper.insert(user);
	}

	// ログインIDとパスワードを照合
	public boolean checkLogin(String loginId, String password) {

		User user = userMapper.findByLoginId(loginId);

		if (user == null || password == null) {
			return false;
		}

		return passwordEncoder.matches(
				password,
				user.getPasswordHash());
	}

	// ログインIDからユーザー情報を取得
	public User getUserByLoginId(String loginId) {
		return userMapper.findByLoginId(loginId);
	}

    // パスワード再設定
    public void resetPassword(
            String userName,
            String loginId,
            String newPassword,
            String confirmPassword) {

        // 入力チェック
        if (userName == null || userName.isBlank()
                || loginId == null || loginId.isBlank()) {
            throw new IllegalArgumentException(
                    "ユーザー名とログインIDを入力してください。");
        }

        // パスワードの文字数チェック
        if (newPassword == null
                || newPassword.length() < 8
                || newPassword.length() > 20) {
            throw new IllegalArgumentException(
                    "パスワードは8〜20文字で入力してください。");
        }

        // 確認用パスワードとの一致確認
        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException(
                    "確認用パスワードが一致しません。");
        }

        // ログインIDからユーザーを検索
        User user = userMapper.findByLoginId(loginId);

        // ユーザー名とログインIDの一致確認
        if (user == null
                || !user.getUserName().equals(userName)) {
            throw new IllegalArgumentException(
                    "ユーザー名またはログインIDが一致しません。");
        }

        // 新しいパスワードをハッシュ化
        String passwordHash =
                passwordEncoder.encode(newPassword);

        // MySQLのパスワードを更新
        int updated = userMapper.updatePasswordHash(
                user.getUserId(),
                passwordHash);

        if (updated != 1) {
            throw new IllegalStateException(
                    "パスワードを更新できませんでした。");
        }
    }

}
