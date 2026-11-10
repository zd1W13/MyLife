
package com.mylife.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.mylife.domain.Account;
import com.mylife.domain.User;
import com.mylife.service.AccountService;
import com.mylife.service.AuthService;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;
    private final AuthService authService;

    // コンストラクタ
    public AccountController(
            AccountService accountService,
            AuthService authService) {

        this.accountService = accountService;
        this.authService = authService;
    }

    // ログイン中のユーザーIDを取得
    private Integer getUserId(Authentication authentication) {

        if (authentication == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "ログインが必要です。"
            );
        }

        User user = authService.getUserByLoginId(
            authentication.getName()
        );

        if (user == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "ユーザーが見つかりません。"
            );
        }

        return user.getUserId();
    }

    // 指定した日付の家計簿を取得
    @GetMapping("/{date}")
    public List<Account> getAccounts(
            @PathVariable
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            Authentication authentication) {

        Integer userId = getUserId(authentication);

        return accountService.getAccounts(userId, date);
    }

    // 指定した月の家計簿をまとめて取得
    @GetMapping("/month/{year}/{month}")
    public List<Account> getMonthlyAccounts(
            @PathVariable int year,
            @PathVariable int month,
            Authentication authentication) {

        if (year < 1 || year > 9999
                || month < 1 || month > 12) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "年月が正しくありません。"
            );
        }

        Integer userId = getUserId(authentication);

        return accountService.getMonthlyAccounts(
            userId, year, month
        );
    }

    // 指定した日付の家計簿を保存
    @PutMapping("/{date}")
    public ResponseEntity<?> saveAccounts(
            @PathVariable
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @RequestBody List<Account> accounts,
            Authentication authentication) {

        Integer userId = getUserId(authentication);

        try {
            accountService.saveAccounts(
                userId,
                date,
                accounts
            );

            return ResponseEntity.ok(
                Map.of("message", "家計簿を保存しました。")
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }
}
