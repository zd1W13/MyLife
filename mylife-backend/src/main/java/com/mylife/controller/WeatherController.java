
package com.mylife.controller;

import java.net.URI;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import com.mylife.domain.User;
import com.mylife.domain.UserPreferences;
import com.mylife.service.AuthService;
import com.mylife.service.LocationService;
import com.mylife.service.UserPreferencesService;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final RestClient restClient = RestClient.create();

    private final AuthService authService;
    private final UserPreferencesService preferencesService;
    private final LocationService locationService;

    // コンストラクタ
    public WeatherController(
            AuthService authService,
            UserPreferencesService preferencesService,
            LocationService locationService) {

        this.authService = authService;
        this.preferencesService = preferencesService;
        this.locationService = locationService;
    }

    // 緯度・経度から天気を取得
    @GetMapping
    public ResponseEntity<String> getWeather(
            @RequestParam double latitude,
            @RequestParam double longitude) {

        // 緯度・経度のチェック
        if (!Double.isFinite(latitude)
                || !Double.isFinite(longitude)
                || latitude < -90 || latitude > 90
                || longitude < -180 || longitude > 180) {

            return ResponseEntity.badRequest().build();
        }

        // Open-Meteoから天気情報を取得
        String url =
            "https://api.open-meteo.com/v1/forecast"
            + "?latitude=" + latitude
            + "&longitude=" + longitude
            + "&current=temperature_2m,relative_humidity_2m,weather_code"
            + "&hourly=weather_code,precipitation_probability"
            + "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max"
            + "&timezone=Asia%2FTokyo"
            + "&forecast_days=1";

        String weatherJson = restClient.get()
                .uri(URI.create(url))
                .retrieve()
                .body(String.class);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(weatherJson);
    }

    // ログイン中のユーザーが設定した地域の天気
    @GetMapping("/my")
    public ResponseEntity<?> getMyWeather(
            Authentication authentication) {

        // ① ログイン中のユーザーを取得
        User user = authService.getUserByLoginId(
            authentication.getName()
        );

        if (user == null) {
            return ResponseEntity.status(401).body(
                Map.of("message", "ユーザーが見つかりません。")
            );
        }

        // ② MySQLから地域設定を取得
        UserPreferences preferences =
                preferencesService.getPreferences(
                    user.getUserId()
                );

        if (preferences == null
                || preferences.getPrefecture() == null
                || preferences.getPrefecture().isBlank()
                || preferences.getCity() == null
                || preferences.getCity().isBlank()) {

            return ResponseEntity.badRequest().body(
                Map.of("message", "天気表示地域が未設定です。")
            );
        }

        try {
            // ③ 市区町村を緯度・経度に変換
            LocationService.Coordinates coordinates =
                    locationService.findCoordinates(
                        preferences.getPrefecture(),
                        preferences.getCity()
                    );

            // ④ 設定した地域の天気を取得
            return getWeather(
                coordinates.latitude(),
                coordinates.longitude()
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }
}
