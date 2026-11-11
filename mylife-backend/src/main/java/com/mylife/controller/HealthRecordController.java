
package com.mylife.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mylife.domain.HealthRecord;
import com.mylife.service.AuthService;
import com.mylife.service.HealthRecordService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
public class HealthRecordController {

	private final HealthRecordService healthRecordService;
	private final AuthService authService;

	// 体重・体脂肪率の記録一覧を取得
	@GetMapping("/history")
	public ResponseEntity<List<HealthRecord>> getWeightHistory(
			Authentication authentication) {

		Integer userId = authService
				.getUserByLoginId(authentication.getName())
				.getUserId();

		List<HealthRecord> history = healthRecordService.getWeightHistory(userId);

		return ResponseEntity.ok(history);
	}

	// 指定した日付の体調記録を取得
	@GetMapping("/{date}")
	public ResponseEntity<?> getHealthRecord(
			@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
			Authentication authentication) {

		Integer userId = authService
				.getUserByLoginId(authentication.getName())
				.getUserId();

		HealthRecord record = healthRecordService.getHealthRecord(
				userId, date);

		// 登録がなければ空のデータを返す
		if (record == null) {
			return ResponseEntity.ok(Map.of());
		}

		return ResponseEntity.ok(record);
	}

	// 体調記録を保存・更新
	@PutMapping("/{date}")
	public ResponseEntity<?> saveHealthRecord(
			@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
			@RequestBody HealthRecord input,
			Authentication authentication) {

		Integer userId = authService
				.getUserByLoginId(authentication.getName())
				.getUserId();

		try {
			healthRecordService.saveHealthRecord(
					userId, date, input);

			return ResponseEntity.ok(
					Map.of("message", "体調記録を保存しました。"));

		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(
					Map.of("message", e.getMessage()));
		}
	}
}
