package com.ads.ecommerce.infraestructure.keycloakAdapter.service;

import java.net.URL;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import com.auth0.jwk.Jwk;
import com.auth0.jwk.UrlJwkProvider;

/**
 * JWK resolver.
 *
 * Fix: en vez de depender de un "certs-id" hardcodeado (que cambia),
 * obtenemos el JWK por el 'kid' que viene en el header del JWT.
 */
@Service
public class JwtService {

    @Value("${keycloak.jwk-set-uri}")
    private String jwksUrl;

    @Cacheable(value = "jwkCache")
    public Jwk getJwk(String kid) throws Exception {
        if (kid == null || kid.isBlank()) {
            throw new IllegalArgumentException("JWT kid is empty");
        }
        URL url = new URL(jwksUrl);
        UrlJwkProvider provider = new UrlJwkProvider(url);
        return provider.get(kid.trim());
    }
}
