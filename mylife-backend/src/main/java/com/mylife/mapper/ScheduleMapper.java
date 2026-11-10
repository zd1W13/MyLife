
package com.mylife.mapper;

import java.time.LocalDate;
import java.util.List;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import com.mylife.domain.Schedule;

@Mapper
public interface ScheduleMapper {

    // 指定した日付の予定を取得
    @Select("""
        SELECT
            schedule_id AS scheduleId,
            user_id AS userId,
            schedule_date AS scheduleDate,
            schedule_time AS scheduleTime,
            title,
            reminder,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM schedules
        WHERE user_id = #{userId}
          AND schedule_date = #{date}
        ORDER BY schedule_time, schedule_id
        """)
    List<Schedule> findByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );

    // 新しい予定を登録
    @Insert("""
        INSERT INTO schedules
            (user_id, schedule_date,
             schedule_time, title, reminder)
        VALUES
            (#{userId}, #{scheduleDate},
             #{scheduleTime}, #{title}, #{reminder})
        """)
    @Options(
        useGeneratedKeys = true,
        keyProperty = "scheduleId"
    )
    int insert(Schedule schedule);

    // 指定した日付の予定を削除
    @Delete("""
        DELETE FROM schedules
        WHERE user_id = #{userId}
          AND schedule_date = #{date}
        """)
    int deleteByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );

    // 指定した期間の予定をまとめて取得
    @Select("""
        SELECT
            schedule_id AS scheduleId,
            user_id AS userId,
            schedule_date AS scheduleDate,
            schedule_time AS scheduleTime,
            title,
            reminder,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM schedules
        WHERE user_id = #{userId}
          AND schedule_date >= #{startDate}
          AND schedule_date < #{endDate}
        ORDER BY schedule_date, schedule_time, schedule_id
        """)
    List<Schedule> findByUserIdAndDateRange(
        @Param("userId") Integer userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

}

