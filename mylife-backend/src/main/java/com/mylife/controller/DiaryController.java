
package com.mylife.controller;

import java.time.LocalDate;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mylife.domain.Diary;
import com.mylife.service.AuthService;
import com.mylife.service.DiaryService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/diaries")
@RequiredArgsConstructor
public class DiaryController {

    private final DiaryService diaryService;
    private final AuthService authService;

    // 指定した日付の日記を取得
    @GetMapping("/{date}")
    public ResponseEntity<?> getDiary(
            @PathVariable
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            Authentication authentication) {

        Integer userId = authService
                .getUserByLoginId(authentication.getName())
                .getUserId();

        Diary diary = diaryService.getDiary(userId, date);

        // 日記が登録されていない場合は空のデータを返す
        if (diary == null) {
            return ResponseEntity.ok(Map.of());
        }

        return ResponseEntity.ok(diary);
    }

    // 日記を保存・更新・削除
    @PutMapping("/{date}")
    public ResponseEntity<?> saveDiary(
            @PathVariable
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @RequestBody Diary input,
            Authentication authentication) {

        Integer userId = authService
                .getUserByLoginId(authentication.getName())
                .getUserId();

        try {
            diaryService.saveDiary(userId, date, input);

            return ResponseEntity.ok(
                    Map.of("message", "日記を保存しました。")
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }
}
