
package com.mylife.domain;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class User {

    private Integer userId;
    private String loginId;
    private String userName;
    private String passwordHash;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
