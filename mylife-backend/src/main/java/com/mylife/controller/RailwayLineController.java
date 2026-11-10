
package com.mylife.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.mylife.domain.RailwayLine;
import com.mylife.mapper.RailwayLineMapper;

@RestController
@RequestMapping("/api/railway-lines")
public class RailwayLineController {

    private final RailwayLineMapper railwayLineMapper;

    // コンストラクタ
    public RailwayLineController(
            RailwayLineMapper railwayLineMapper) {
        this.railwayLineMapper = railwayLineMapper;
    }

    // 都道府県に対応する鉄道路線を取得
    @GetMapping
    public List<RailwayLine> getRailwayLines(
            @RequestParam String prefecture) {

        return railwayLineMapper.findByPrefecture(prefecture);
    }
}
