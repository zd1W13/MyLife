
package com.mylife.mapper;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import com.mylife.domain.User;

@Mapper
public interface UserMapper {

    // ログインIDからユーザーを検索
    @Select("""
        SELECT
            user_id AS userId,
            login_id AS loginId,
            user_name AS userName,
            password_hash AS passwordHash,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM users
        WHERE login_id = #{loginId}
        """)
    User findByLoginId(@Param("loginId") String loginId);

    // 新しいユーザーを登録
    @Insert("""
        INSERT INTO users
            (login_id, user_name, password_hash)
        VALUES
            (#{loginId}, #{userName}, #{passwordHash})
        """)
    @Options(useGeneratedKeys = true, keyProperty = "userId")
    int insert(User user);
    

    // パスワードを更新
    @Update("""
        UPDATE users
        SET password_hash = #{passwordHash}
        WHERE user_id = #{userId}
        """)
    int updatePasswordHash(
        @Param("userId") Integer userId,
        @Param("passwordHash") String passwordHash
    );

}
