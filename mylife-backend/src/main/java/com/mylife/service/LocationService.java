
package com.mylife.service;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class LocationService {

    private final RestClient restClient = RestClient.create();

    // 緯度・経度をまとめて扱う
    public record Coordinates(
            double latitude,
            double longitude
    ) {}

    // 都道府県・市区町村から緯度経度を取得
    public Coordinates findCoordinates(
            String prefecture,
            String city) {

        if (prefecture == null || prefecture.isBlank()
                || city == null || city.isBlank()) {
            throw new IllegalArgumentException(
                "都道府県と市区町村を指定してください。"
            );
        }

        // 日本の住所データAPI
        String encodedPrefecture = URLEncoder.encode(
                prefecture,
                StandardCharsets.UTF_8
        );

        String url =
                "https://japanese-addresses-v2.geoloniamaps.com"
                + "/api/ja/"
                + encodedPrefecture
                + ".json";

        Map<?, ?> response = restClient.get()
                .uri(URI.create(url))
                .retrieve()
                .body(Map.class);

        if (response == null
                || !(response.get("data") instanceof List<?> cities)) {
            throw new IllegalStateException(
                "住所データを取得できませんでした。"
            );
        }

        double latitudeTotal = 0;
        double longitudeTotal = 0;
        int count = 0;

        // 市区町村を検索
        for (Object item : cities) {

            if (!(item instanceof Map<?, ?> municipality)) {
                continue;
            }

            String cityName =
                    String.valueOf(municipality.get("city"));

            String wardName =
                    municipality.get("ward") instanceof String ward
                    ? ward : "";

            // 通常の市区町村、または政令指定都市を判定
            boolean exactMatch =
                    city.equals(cityName + wardName);

            boolean cityLevelMatch =
                    !wardName.isEmpty() && city.equals(cityName);

            if (!exactMatch && !cityLevelMatch) {
                continue;
            }

            // pointは[経度, 緯度]の順番
            if (!(municipality.get("point") instanceof List<?> point)
                    || point.size() < 2
                    || !(point.get(0) instanceof Number longitude)
                    || !(point.get(1) instanceof Number latitude)) {
                continue;
            }

            // 市区町村が完全一致した場合
            if (exactMatch) {
                return new Coordinates(
                    latitude.doubleValue(),
                    longitude.doubleValue()
                );
            }

            // 大阪市などは各区の座標を平均する
            latitudeTotal += latitude.doubleValue();
            longitudeTotal += longitude.doubleValue();
            count++;
        }

        if (count > 0) {
            return new Coordinates(
                latitudeTotal / count,
                longitudeTotal / count
            );
        }

        throw new IllegalArgumentException(
            "指定された市区町村が見つかりません。"
        );
    }
}
