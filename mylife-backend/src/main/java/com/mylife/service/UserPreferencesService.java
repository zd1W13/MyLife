
package com.mylife.service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mylife.domain.RailwayLine;
import com.mylife.domain.UserPreferences;
import com.mylife.mapper.UserPreferencesMapper;
import com.mylife.mapper.UserRailwayLineMapper;

@Service
public class UserPreferencesService {

    private final UserPreferencesMapper preferencesMapper;
    private final UserRailwayLineMapper railwayLineMapper;

    // コンストラクタ
    public UserPreferencesService(
            UserPreferencesMapper preferencesMapper,
            UserRailwayLineMapper railwayLineMapper) {

        this.preferencesMapper = preferencesMapper;
        this.railwayLineMapper = railwayLineMapper;
    }

    // ユーザー設定を取得
    public UserPreferences getPreferences(Integer userId) {
        return preferencesMapper.findByUserId(userId);
    }

    // 選択済みの鉄道路線を取得
    public List<RailwayLine> getSelectedRailwayLines(
            Integer userId) {

        return railwayLineMapper.findByUserId(userId);
    }

    // 地域と服装の設定を保存
    @Transactional
    public void savePreferences(
            Integer userId,
            String prefecture,
            String city,
            String temperaturePreference) {

        if (prefecture == null || prefecture.isBlank()
                || prefecture.length() > 20) {
            throw new IllegalArgumentException(
                "都道府県を正しく選択してください。"
            );
        }

        if (city == null || city.isBlank()
                || city.length() > 50) {
            throw new IllegalArgumentException(
                "市区町村を正しく選択してください。"
            );
        }

        if (!"暑がり".equals(temperaturePreference)
                && !"普通".equals(temperaturePreference)
                && !"寒がり".equals(temperaturePreference)) {
            throw new IllegalArgumentException(
                "服装の好みを正しく選択してください。"
            );
        }

        UserPreferences preferences = new UserPreferences();

        preferences.setUserId(userId);
        preferences.setPrefecture(prefecture);
        preferences.setCity(city);
        preferences.setTemperaturePreference(
            temperaturePreference
        );

        UserPreferences existing =
            preferencesMapper.findByUserId(userId);

        if (existing == null) {
            preferencesMapper.insert(preferences);
        } else {
            preferencesMapper.update(preferences);
        }
    }

    // 地域・服装・鉄道路線をまとめて保存
    @Transactional
    public void saveAllSettings(
            Integer userId,
            String prefecture,
            String city,
            String temperaturePreference,
            List<Integer> railwayLineIds) {

        // ① 地域と服装の設定を保存
        savePreferences(
            userId,
            prefecture,
            city,
            temperaturePreference
        );

        // ② 鉄道路線の入力チェック
        if (railwayLineIds == null) {
            throw new IllegalArgumentException(
                "鉄道路線の指定が正しくありません。"
            );
        }

        Set<Integer> uniqueIds = new HashSet<>();

        for (Integer lineId : railwayLineIds) {
            if (lineId == null || lineId <= 0
                    || !uniqueIds.add(lineId)) {
                throw new IllegalArgumentException(
                    "鉄道路線の指定が正しくありません。"
                );
            }
        }

        // ③ 古い路線の登録を削除
        railwayLineMapper.deleteByUserId(userId);

        // ④ 新しく選んだ路線を登録
        for (Integer lineId : railwayLineIds) {
            railwayLineMapper.insert(userId, lineId);
        }
    }
}
