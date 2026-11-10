
package com.mylife.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

	// ログイン状態をHTTPセッションに保存するための設定
	@Bean
	public HttpSessionSecurityContextRepository securityContextRepository() {
		return new HttpSessionSecurityContextRepository();
	}

	@Bean
	public SecurityFilterChain securityFilterChain(
			HttpSecurity http,
			HttpSessionSecurityContextRepository repository) throws Exception {

		http
				.cors(cors -> {
				})

				.csrf(csrf -> csrf.ignoringRequestMatchers(
						"/api/auth/register",
						"/api/auth/login",
						"/api/auth/reset-password"))

				.securityContext(context -> context
						.securityContextRepository(repository))

				.authorizeHttpRequests(auth -> auth

						.requestMatchers(
								"/api/auth/register",
								"/api/auth/login",
								"/api/auth/csrf",
								"/api/auth/reset-password")
						.permitAll()

						.anyRequest().authenticated())

				.exceptionHandling(ex -> ex
						.authenticationEntryPoint(
								(request, response, error) -> response.sendError(HttpStatus.UNAUTHORIZED.value())))

				.logout(logout -> logout
						.logoutUrl("/api/auth/logout")
						.logoutSuccessHandler(
								new HttpStatusReturningLogoutSuccessHandler(
										HttpStatus.NO_CONTENT)))

				.formLogin(form -> form.disable())
				.httpBasic(basic -> basic.disable());

		return http.build();
	}

	@Bean
	public UrlBasedCorsConfigurationSource corsConfigurationSource() {

		CorsConfiguration config = new CorsConfiguration();

		config.setAllowedOrigins(
				List.of("http://localhost:5173"));

		config.setAllowedMethods(
				List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));

		config.setAllowedHeaders(
				List.of("Content-Type", "X-CSRF-TOKEN"));

		config.setAllowCredentials(true);

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

		source.registerCorsConfiguration("/api/**", config);

		return source;
	}
}
