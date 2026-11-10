
package com.mylife.controller;

import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mylife.domain.User;
import com.mylife.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final HttpSessionSecurityContextRepository securityContextRepository;

    public AuthController(
            AuthService authService,
            HttpSessionSecurityContextRepository securityContextRepository) {

        this.authService = authService;
        this.securityContextRepository = securityContextRepository;
    }

    // ユーザー登録
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {

        if (request.password() == null ||
                !request.password().equals(request.confirmPassword())) {

            return ResponseEntity.badRequest().body(
                Map.of("message", "パスワードが一致しません。")
            );
        }

        try {
            authService.register(
                request.userName(),
                request.loginId(),
                request.password()
            );

            return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of("message", "ユーザー登録が完了しました。")
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }

    // ログイン
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest loginRequest,
            HttpServletRequest request,
            HttpServletResponse response) {

        // MySQLの情報と照合する
        boolean success = authService.checkLogin(
            loginRequest.loginId(),
            loginRequest.password()
        );

        if (!success) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of(
                    "message",
                    "ログインIDまたはパスワードが正しくありません。"
                )
            );
        }

        // ログイン成功時の認証情報を作る
        Authentication authentication =
            UsernamePasswordAuthenticationToken.authenticated(
                loginRequest.loginId(),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
            );

        // ログイン状態を設定する
        SecurityContext context =
            SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        // セッションIDを更新する
        request.getSession(true);
        request.changeSessionId();

        // セッションにログイン状態を保存する
        securityContextRepository.saveContext(
            context, request, response
        );

        return ResponseEntity.ok(
            Map.of(
                "message", "ログインしました。",
                "loginId", loginRequest.loginId()
            )
        );
    }


    // ログイン中のユーザー情報を取得
    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {

        // ログインIDからMySQLのユーザー情報を取得
        User user = authService.getUserByLoginId(
            authentication.getName()
        );

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "ユーザーが見つかりません。"));
        }

        return ResponseEntity.ok(
            Map.of(
                "loginId", user.getLoginId(),
                "userName", user.getUserName(),
                "authenticated", true
            )
        );
    }


    // CSRFトークンを取得する
    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken csrfToken) {
        return csrfToken;
    }

    public record RegisterRequest(
        String userName,
        String loginId,
        String password,
        String confirmPassword
    ) {}

    public record LoginRequest(
        String loginId,
        String password
    ) {}

    // パスワード再設定
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> request) {

        try {
            authService.resetPassword(
                    request.get("userName"),
                    request.get("loginId"),
                    request.get("newPassword"),
                    request.get("confirmPassword")
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "パスワードを再設定しました。"
                    )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

}
