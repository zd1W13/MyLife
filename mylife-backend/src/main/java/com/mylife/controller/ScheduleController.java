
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

import com.mylife.domain.Schedule;
import com.mylife.domain.User;
import com.mylife.service.AuthService;
import com.mylife.service.ScheduleService;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;
    private final AuthService authService;

    // コンストラクタ
    public ScheduleController(
            ScheduleService scheduleService,
            AuthService authService) {

        this.scheduleService = scheduleService;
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

    // 指定した日付の予定を取得
    @GetMapping("/{date}")
    public List<Schedule> getSchedules(
            @PathVariable
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            Authentication authentication) {

        Integer userId = getUserId(authentication);

        return scheduleService.getSchedules(userId, date);
    }

    // 指定した日付の予定を保存
    @PutMapping("/{date}")
    public ResponseEntity<?> saveSchedules(
            @PathVariable
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @RequestBody List<Schedule> schedules,
            Authentication authentication) {

        Integer userId = getUserId(authentication);

        try {
            scheduleService.saveSchedules(
                userId,
                date,
                schedules
            );

            return ResponseEntity.ok(
                Map.of("message", "予定を保存しました。")
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }

    // 指定した月の予定をまとめて取得
    @GetMapping("/month/{year}/{month}")
    public List<Schedule> getMonthlySchedules(
            @PathVariable int year,
            @PathVariable int month,
            Authentication authentication) {

        // 年月の入力チェック
        if (year < 1 || year > 9999
                || month < 1 || month > 12) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "年月が正しくありません。"
            );
        }

        // ログイン中のユーザーIDを取得
        Integer userId = getUserId(authentication);

        // MySQLから1か月分の予定を取得
        return scheduleService.getMonthlySchedules(
            userId, year, month
        );
    }

}
