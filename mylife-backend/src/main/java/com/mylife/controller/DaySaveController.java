
package com.mylife.controller;

import java.time.LocalDate;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mylife.dto.DaySaveRequest;
import com.mylife.service.AuthService;
import com.mylife.service.DaySaveService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/day")
@RequiredArgsConstructor
public class DaySaveController {

    private final DaySaveService daySaveService;
    private final AuthService authService;

    // 予定・家計簿・体調・日記をまとめて保存
    @PutMapping("/{date}")
    public ResponseEntity<?> saveDay(
            @PathVariable
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @RequestBody DaySaveRequest request,
            Authentication authentication) {

        // ログイン中のユーザーIDを取得
        Integer userId = authService
                .getUserByLoginId(authentication.getName())
                .getUserId();

        try {
            // 4つのデータをまとめて保存
            daySaveService.saveDay(
                    userId,
                    date,
                    request
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "1日分のデータを保存しました。"
                    )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }
}
