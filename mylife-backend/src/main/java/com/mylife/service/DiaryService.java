
package com.mylife.service;

import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mylife.domain.Diary;
import com.mylife.mapper.DiaryMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DiaryService {

    private final DiaryMapper diaryMapper;

    // 指定した日付の日記を取得
    public Diary getDiary(Integer userId, LocalDate date) {

        return diaryMapper.findByUserIdAndDate(userId, date);
    }

    // 日記を保存・更新・削除
    @Transactional
    public void saveDiary(
            Integer userId,
            LocalDate date,
            Diary input) {

        if (input == null) {
            throw new IllegalArgumentException(
                    "日記のデータがありません。");
        }

        // 日記の本文を取得
        String content = input.getContent();

        if (content == null) {
            content = "";
        }

        // 1000文字以内か確認
        if (content.length() > 1000) {
            throw new IllegalArgumentException(
                    "日記は1000文字以内で入力してください。");
        }

        // 同じ日付の古い日記を削除
        diaryMapper.deleteByUserIdAndDate(userId, date);

        // 空欄なら削除だけで終了
        if (content.trim().isEmpty()) {
            return;
        }

        // 新しい日記を作成
        Diary diary = new Diary();

        diary.setUserId(userId);
        diary.setDiaryDate(date);
        diary.setContent(content);

        // MySQLに登録
        diaryMapper.insert(diary);
    }
}
