
package com.mylife.mapper;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import com.mylife.domain.RailwayLine;

@Mapper
public interface RailwayLineMapper {

    // 指定した都道府県の鉄道路線を取得する
    @Select("""
        SELECT
            railway_line_id AS railwayLineId,
            line_name AS lineName,
            operator_name AS operatorName,
            prefecture
        FROM railway_lines
        WHERE prefecture = #{prefecture}
        ORDER BY operator_name, line_name
        """)
    List<RailwayLine> findByPrefecture(
        @Param("prefecture") String prefecture
    );

}
