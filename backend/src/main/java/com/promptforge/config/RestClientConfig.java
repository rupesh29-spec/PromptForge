package com.promptforge.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration
public class RestClientConfig {

    @Bean("llmRestClient")
    public RestClient llmRestClient(AiProviderProperties properties) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(Math.max(1000, properties.llm().connectTimeoutMs())));
        factory.setReadTimeout(Duration.ofMillis(Math.max(5000, properties.llm().readTimeoutMs())));
        return RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    @Bean("imageRestClient")
    public RestClient imageRestClient(AiProviderProperties properties) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(Math.max(1000, properties.image().connectTimeoutMs())));
        factory.setReadTimeout(Duration.ofMillis(Math.max(5000, properties.image().readTimeoutMs())));
        return RestClient.builder()
                .requestFactory(factory)
                .build();
    }
}
