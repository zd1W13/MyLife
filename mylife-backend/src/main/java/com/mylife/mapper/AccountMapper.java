
package com.mylife.mapper;

import java.time.LocalDate;
import java.util.List;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import com.mylife.domain.Account;

@Mapper
public interface AccountMapper {

    // 指定した日付の家計簿を取得
    @Select("""
        SELECT
            account_id AS accountId,
            user_id AS userId,
            account_date AS accountDate,
            type,
            category,
            detail,
            amount,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM accounts
        WHERE user_id = #{userId}
          AND account_date = #{date}
        ORDER BY account_id
        """)
    List<Account> findByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );

    // 指定した期間の家計簿を取得
    @Select("""
        SELECT
            account_id AS accountId,
            user_id AS userId,
            account_date AS accountDate,
            type,
            category,
            detail,
            amount,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM accounts
        WHERE user_id = #{userId}
          AND account_date >= #{startDate}
          AND account_date < #{endDate}
        ORDER BY account_date, account_id
        """)
    List<Account> findByUserIdAndDateRange(
        @Param("userId") Integer userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    // 新しい家計簿を登録
    @Insert("""
        INSERT INTO accounts
            (user_id, account_date, type,
             category, detail, amount)
        VALUES
            (#{userId}, #{accountDate}, #{type},
             #{category}, #{detail}, #{amount})
        """)
    @Options(
        useGeneratedKeys = true,
        keyProperty = "accountId"
    )
    int insert(Account account);

    // 指定した日付の家計簿を削除
    @Delete("""
        DELETE FROM accounts
        WHERE user_id = #{userId}
          AND account_date = #{date}
        """)
    int deleteByUserIdAndDate(
        @Param("userId") Integer userId,
        @Param("date") LocalDate date
    );
}
