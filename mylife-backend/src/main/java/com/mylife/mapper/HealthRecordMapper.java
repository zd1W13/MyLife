
package com.mylife.mapper;

import java.time.LocalDate;
import java.util.List;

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
			            weight_kg AS weightKg,
			body_fat_percent AS bodyFatPercent,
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
			@Param("date") LocalDate date);

	// 体調記録を登録
	@Insert("""
			INSERT INTO health_records
			    (user_id, record_date, temperature,
			     weight_kg, body_fat_percent,
			     mood, `condition`, note)
			VALUES
			    (#{userId}, #{recordDate}, #{temperature},
			     #{weightKg}, #{bodyFatPercent},
			     #{mood}, #{condition}, #{note})
			""")
	@Options(useGeneratedKeys = true, keyProperty = "healthId")
	int insert(HealthRecord healthRecord);

	// 指定した日付の体調記録を削除
	@Delete("""
			DELETE FROM health_records
			WHERE user_id = #{userId}
			  AND record_date = #{date}
			""")
	int deleteByUserIdAndDate(
			@Param("userId") Integer userId,
			@Param("date") LocalDate date);
	
	// 体重・体脂肪率の記録一覧を取得
	@Select("""
	    SELECT
	        health_id AS healthId,
	        user_id AS userId,
	        record_date AS recordDate,
	        weight_kg AS weightKg,
	        body_fat_percent AS bodyFatPercent
	    FROM health_records
	    WHERE user_id = #{userId}
	      AND (weight_kg IS NOT NULL
	           OR body_fat_percent IS NOT NULL)
	    ORDER BY record_date DESC
	    """)
	List<HealthRecord> findWeightHistory(
	        @Param("userId") Integer userId);
}
