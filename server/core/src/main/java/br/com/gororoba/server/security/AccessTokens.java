package br.com.gororoba.server.security;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Token de acesso curto (JWT, HS256). O cabeçalho é fixo e comparado por igualdade:
 * não existe como o cliente escolher o algoritmo.
 */
public final class AccessTokens {
    private static final Base64.Encoder ENC = Base64.getUrlEncoder().withoutPadding();
    private static final String HEADER = ENC.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
    private static final Pattern CLAIMS = Pattern.compile("\\{\"iss\":\"gororoba\",\"sub\":\"([0-9a-f-]{36})\",\"iat\":(\\d{1,12}),\"exp\":(\\d{1,12})\\}");

    private final byte[] secret;
    private final Duration ttl;
    private final Clock clock;

    public AccessTokens(byte[] secret, Duration ttl, Clock clock) {
        if (secret.length < 32) throw new IllegalArgumentException("o segredo do JWT precisa ter pelo menos 32 bytes");
        this.secret = secret.clone();
        this.ttl = ttl;
        this.clock = clock;
    }

    public long ttlSeconds() { return ttl.toSeconds(); }

    public String issue(String playerId) {
        long now = clock.instant().getEpochSecond();
        String body = "{\"iss\":\"gororoba\",\"sub\":\"" + playerId + "\",\"iat\":" + now + ",\"exp\":" + (now + ttl.toSeconds()) + "}";
        String head = HEADER + "." + ENC.encodeToString(body.getBytes(StandardCharsets.UTF_8));
        return head + "." + ENC.encodeToString(sign(head));
    }

    /** Devolve o id do jogador, ou vazio se o token for falso, estiver alterado ou vencido. */
    public Optional<String> verify(String token) {
        if (token == null || token.length() > 1024) return Optional.empty();
        String[] p = token.split("\\.", -1);
        if (p.length != 3 || !p[0].equals(HEADER)) return Optional.empty();
        try {
            byte[] given = Base64.getUrlDecoder().decode(p[2]);
            if (!MessageDigest.isEqual(given, sign(p[0] + "." + p[1]))) return Optional.empty();
            Matcher m = CLAIMS.matcher(new String(Base64.getUrlDecoder().decode(p[1]), StandardCharsets.UTF_8));
            if (!m.matches() || Long.parseLong(m.group(3)) <= clock.instant().getEpochSecond()) return Optional.empty();
            return Optional.of(m.group(1));
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    private byte[] sign(String text) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return mac.doFinal(text.getBytes(StandardCharsets.US_ASCII));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("HmacSHA256 indisponível", e);
        }
    }
}
