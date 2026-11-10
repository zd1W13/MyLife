
package com.mylife.mapper;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import com.mylife.domain.UserPreferences;

@Mapper
public interface UserPreferencesMapper {

    // ユーザーIDから設定情報を取得
    @Select("""
        SELECT
            user_id AS userId,
            prefecture,
            city,
            temperature_preference AS temperaturePreference,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM user_preferences
        WHERE user_id = #{userId}
        """)
    UserPreferences findByUserId(
        @Param("userId") Integer userId
    );

    // 設定情報を新規登録
    @Insert("""
        INSERT INTO user_preferences
            (user_id, prefecture, city, temperature_preference)
        VALUES
            (#{userId}, #{prefecture}, #{city},
             #{temperaturePreference})
        """)
    int insert(UserPreferences preferences);

    // 設定情報を更新
    @Update("""
        UPDATE user_preferences
        SET
            prefecture = #{prefecture},
            city = #{city},
            temperature_preference = #{temperaturePreference}
        WHERE user_id = #{userId}
        """)
    int update(UserPreferences preferences);
}
