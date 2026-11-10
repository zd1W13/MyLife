
package com.mylife.service;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mylife.domain.HealthRecord;
import com.mylife.mapper.HealthRecordMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class HealthRecordService {

    private final HealthRecordMapper healthRecordMapper;

    // 指定した日付の体調記録を取得
    public HealthRecord getHealthRecord(
            Integer userId, LocalDate date) {

        return healthRecordMapper.findByUserIdAndDate(
                userId, date);
    }

    // 体調記録を保存・更新
    @Transactional
    public void saveHealthRecord(
            Integer userId,
            LocalDate date,
            HealthRecord input) {

        if (input == null) {
            throw new IllegalArgumentException(
                    "体調記録のデータがありません。");
        }

        BigDecimal temperature = input.getTemperature();
        String mood = emptyToNull(input.getMood());
        String condition = emptyToNull(input.getCondition());
        String note = emptyToNull(input.getNote());

        // 体調メモは50文字以内
        if (note != null && note.length() > 50) {
            throw new IllegalArgumentException(
                    "体調メモは50文字以内で入力してください。");
        }

        // 体温は小数第1位まで
        if (temperature != null) {
            if (temperature.compareTo(BigDecimal.ZERO) < 0
                    || temperature.compareTo(
                            new BigDecimal("99.9")) > 0
                    || temperature.scale() > 1) {

                throw new IllegalArgumentException(
                        "体温は0～99.9の範囲で小数第1位まで入力してください。");
            }
        }

        // 何も入力されていないか確認
        boolean hasData =
                temperature != null
                || mood != null
                || condition != null
                || note != null;

        // 同じ日付の古い記録を削除
        healthRecordMapper.deleteByUserIdAndDate(
                userId, date);

        // すべて空欄なら削除だけで終了
        if (!hasData) {
            return;
        }

        // 新しい体調記録を作成
        HealthRecord record = new HealthRecord();

        record.setUserId(userId);
        record.setRecordDate(date);
        record.setTemperature(temperature);
        record.setMood(mood);
        record.setCondition(condition);
        record.setNote(note);

        // MySQLに登録
        healthRecordMapper.insert(record);
    }

    // 空文字をnullに変換
    private String emptyToNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }

        return value.trim();
    }
}
