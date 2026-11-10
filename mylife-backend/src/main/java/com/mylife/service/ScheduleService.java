
package com.mylife.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mylife.domain.Schedule;
import com.mylife.mapper.ScheduleMapper;

@Service
public class ScheduleService {

    private final ScheduleMapper scheduleMapper;

    // コンストラクタ
    public ScheduleService(ScheduleMapper scheduleMapper) {
        this.scheduleMapper = scheduleMapper;
    }

    // 指定した日付の予定を取得
    public List<Schedule> getSchedules(
            Integer userId,
            LocalDate date) {

        return scheduleMapper.findByUserIdAndDate(
            userId, date
        );
    }

    // 指定した日付の予定をまとめて保存
    @Transactional
    public void saveSchedules(
            Integer userId,
            LocalDate date,
            List<Schedule> schedules) {

        if (userId == null || date == null
                || schedules == null) {
            throw new IllegalArgumentException(
                "予定のデータが正しくありません。"
            );
        }

        // ① 保存前に入力内容をチェック
        for (Schedule schedule : schedules) {

            if (schedule == null
                    || schedule.getScheduleTime() == null
                    || schedule.getTitle() == null
                    || schedule.getTitle().isBlank()) {

                throw new IllegalArgumentException(
                    "予定の時間と予定名を入力してください。"
                );
            }

            if (schedule.getTitle().length() > 10) {
                throw new IllegalArgumentException(
                    "予定名は10文字以内で入力してください。"
                );
            }
        }

        // ② その日に登録されている予定を削除
        scheduleMapper.deleteByUserIdAndDate(
            userId, date
        );

        // ③ 新しい予定を登録
        for (Schedule schedule : schedules) {

            Schedule newSchedule = new Schedule();

            newSchedule.setUserId(userId);
            newSchedule.setScheduleDate(date);
            newSchedule.setScheduleTime(
                schedule.getScheduleTime()
            );
            newSchedule.setTitle(
                schedule.getTitle().trim()
            );
            newSchedule.setReminder(
                Boolean.TRUE.equals(schedule.getReminder())
            );

            scheduleMapper.insert(newSchedule);
        }
    }

    // 指定した月の予定をまとめて取得
    public List<Schedule> getMonthlySchedules(
            Integer userId,
            int year,
            int month) {

        // 月の開始日（例：2026-11-01）
        LocalDate startDate = LocalDate.of(year, month, 1);

        // 翌月の開始日（例：2026-12-01）
        LocalDate endDate = startDate.plusMonths(1);

        // MySQLから1か月分の予定を取得
        return scheduleMapper.findByUserIdAndDateRange(
            userId,
            startDate,
            endDate
        );
    }

}

