
package com.mylife.domain;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class UserPreferences {

    private Integer userId;
    private String prefecture;
    private String city;
    private String temperaturePreference;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
