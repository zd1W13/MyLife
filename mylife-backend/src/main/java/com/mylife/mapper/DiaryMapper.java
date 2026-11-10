
package com.mylife.mapper;

import java.time.LocalDate;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import com.mylife.domain.Diary;

@Mapper
public interface DiaryMapper {

    // 指定した日付の日記を取得
    @Select("""
        SELECT
            diary_id AS diaryId,
            user_id AS userId,
            diary_date AS diaryDate,
            content,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM diaries
        WHERE user_id = #{userId}
          AND diary_date = #{date}
        """)
    Diary findByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );

    // 日記を登録
    @Insert("""
        INSERT INTO diaries
            (user_id, diary_date, content)
        VALUES
            (#{userId}, #{diaryDate}, #{content})
        """)
    @Options(
        useGeneratedKeys = true,
        keyProperty = "diaryId"
    )
    int insert(Diary diary);

    // 指定した日付の日記を削除
    @Delete("""
        DELETE FROM diaries
        WHERE user_id = #{userId}
          AND diary_date = #{date}
        """)
    int deleteByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );
}
