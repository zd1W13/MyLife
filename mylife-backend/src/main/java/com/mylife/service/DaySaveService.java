
package com.mylife.service;

import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mylife.domain.Diary;
import com.mylife.domain.HealthRecord;
import com.mylife.dto.DaySaveRequest;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DaySaveService {

    private final ScheduleService scheduleService;
    private final AccountService accountService;
    private final HealthRecordService healthRecordService;
    private final DiaryService diaryService;

    // 4つのデータをまとめて保存
    @Transactional
    public void saveDay(
            Integer userId,
            LocalDate date,
            DaySaveRequest request) {

        // 送信データの確認
        if (request == null
                || request.getSchedules() == null
                || request.getAccounts() == null) {

            throw new IllegalArgumentException(
                    "保存データが正しくありません。");
        }

        // ① 予定を保存
        scheduleService.saveSchedules(
                userId,
                date,
                request.getSchedules()
        );

        // ② 家計簿を保存
        accountService.saveAccounts(
                userId,
                date,
                request.getAccounts()
        );

        // ③ 体調記録を保存
        HealthRecord health = request.getHealth();

        if (health == null) {
            health = new HealthRecord();
        }

        healthRecordService.saveHealthRecord(
                userId,
                date,
                health
        );

        // ④ 日記を保存
        Diary diary = request.getDiary();

        if (diary == null) {
            diary = new Diary();
        }

        diaryService.saveDiary(
                userId,
                date,
                diary
        );
    }
}
