
package com.mylife.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mylife.domain.User;
import com.mylife.domain.UserPreferences;
import com.mylife.service.AuthService;
import com.mylife.service.UserPreferencesService;

@RestController
@RequestMapping("/api/user-preferences")
public class UserPreferencesController {

    private final UserPreferencesService preferencesService;
    private final AuthService authService;

    // コンストラクタ
    public UserPreferencesController(
            UserPreferencesService preferencesService,
            AuthService authService) {

        this.preferencesService = preferencesService;
        this.authService = authService;
    }

    // ログイン中のユーザーIDを取得
    private Integer getUserId(Authentication authentication) {

        User user = authService.getUserByLoginId(
            authentication.getName()
        );

        if (user == null) {
            throw new IllegalStateException(
                "ユーザーが見つかりません。"
            );
        }

        return user.getUserId();
    }

    // ユーザー設定を取得
    @GetMapping
    public ResponseEntity<?> getPreferences(
            Authentication authentication) {

        Integer userId = getUserId(authentication);

        UserPreferences preferences =
            preferencesService.getPreferences(userId);

        // Reactに返すデータを作成
        Map<String, Object> result = new LinkedHashMap<>();

        if (preferences == null) {
            result.put("prefecture", "");
            result.put("city", "");
            result.put("temperaturePreference", "普通");
        } else {
            result.put("prefecture", preferences.getPrefecture());
            result.put("city", preferences.getCity());
            result.put(
                "temperaturePreference",
                preferences.getTemperaturePreference()
            );
        }

        // 登録済みの鉄道路線も取得
        result.put(
            "selectedRailwayLines",
            preferencesService.getSelectedRailwayLines(userId)
        );

        return ResponseEntity.ok(result);
    }

    // ユーザー設定を保存
    @PutMapping
    public ResponseEntity<?> savePreferences(
            @RequestBody PreferencesRequest request,
            Authentication authentication) {

        Integer userId = getUserId(authentication);

        try {
            if (request.railwayLineIds() == null) {

                // 従来のReact画面からの保存にも対応
                preferencesService.savePreferences(
                    userId,
                    request.prefecture(),
                    request.city(),
                    request.temperaturePreference()
                );

            } else {

                // 地域・服装・鉄道路線をまとめて保存
                preferencesService.saveAllSettings(
                    userId,
                    request.prefecture(),
                    request.city(),
                    request.temperaturePreference(),
                    request.railwayLineIds()
                );
            }

            return ResponseEntity.ok(
                Map.of("message", "設定を保存しました。")
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }

    // Reactから受け取るデータ
    public record PreferencesRequest(
        String prefecture,
        String city,
        String temperaturePreference,
        List<Integer> railwayLineIds
    ) {}
}
