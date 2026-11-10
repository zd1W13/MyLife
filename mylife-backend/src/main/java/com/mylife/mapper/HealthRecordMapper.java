
package com.mylife.mapper;

import java.time.LocalDate;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import com.mylife.domain.HealthRecord;

@Mapper
public interface HealthRecordMapper {

    // 指定した日付の体調記録を取得
    @Select("""
        SELECT
            health_id AS healthId,
            user_id AS userId,
            record_date AS recordDate,
            temperature,
            mood,
            `condition`,
            note,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM health_records
        WHERE user_id = #{userId}
          AND record_date = #{date}
        """)
    HealthRecord findByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );

    // 体調記録を登録
    @Insert("""
        INSERT INTO health_records
            (user_id, record_date, temperature,
             mood, `condition`, note)
        VALUES
            (#{userId}, #{recordDate}, #{temperature},
             #{mood}, #{condition}, #{note})
        """)
    @Options(
        useGeneratedKeys = true,
        keyProperty = "healthId"
    )
    int insert(HealthRecord healthRecord);

    // 指定した日付の体調記録を削除
    @Delete("""
        DELETE FROM health_records
        WHERE user_id = #{userId}
          AND record_date = #{date}
        """)
    int deleteByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );
}
