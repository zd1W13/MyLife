
package com.mylife.mapper;

import java.util.List;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import com.mylife.domain.RailwayLine;

@Mapper
public interface UserRailwayLineMapper {

    // ユーザーが登録した鉄道路線を取得
    @Select("""
        SELECT
            r.railway_line_id AS railwayLineId,
            r.line_name AS lineName,
            r.operator_name AS operatorName,
            r.prefecture
        FROM user_railway_lines AS u
        JOIN railway_lines AS r
          ON u.railway_line_id = r.railway_line_id
        WHERE u.user_id = #{userId}
        ORDER BY r.prefecture, r.line_name
        """)
    List<RailwayLine> findByUserId(
        @Param("userId") Integer userId
    );

    // ユーザーの登録済み路線を解除
    @Delete("""
        DELETE FROM user_railway_lines
        WHERE user_id = #{userId}
        """)
    int deleteByUserId(
        @Param("userId") Integer userId
    );

    // ユーザーが選択した路線を登録
    @Insert("""
        INSERT INTO user_railway_lines
            (user_id, railway_line_id)
        VALUES
            (#{userId}, #{railwayLineId})
        """)
    int insert(
        @Param("userId") Integer userId,
        @Param("railwayLineId") Integer railwayLineId
    );
}
