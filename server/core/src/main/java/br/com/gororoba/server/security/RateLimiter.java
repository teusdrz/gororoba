package br.com.gororoba.server.security;

import java.time.Clock;
import java.util.concurrent.ConcurrentHashMap;

/** Balde de fichas por chave (IP, conta...). Fica só na memória e se limpa sozinho. */
public final class RateLimiter {
    private static final int MAX_KEYS = 100_000;
    private final double capacity;
    private final double perMilli;
    private final Clock clock;
    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    private record Bucket(double tokens, long at) { }

    public RateLimiter(int capacity, int perMinute, Clock clock) {
        this.capacity = capacity;
        this.perMilli = perMinute / 60_000.0;
        this.clock = clock;
    }

    public boolean allow(String key) {
        long now = clock.millis();
        if (buckets.size() > MAX_KEYS) sweep(now);
        boolean[] ok = {false};
        buckets.compute(key, (k, b) -> {
            double t = b == null ? capacity : Math.min(capacity, b.tokens + (now - b.at) * perMilli);
            ok[0] = t >= 1;
            return new Bucket(ok[0] ? t - 1 : t, now);
        });
        return ok[0];
    }

    public void sweep(long now) { buckets.values().removeIf(b -> b.tokens + (now - b.at) * perMilli >= capacity); }
    public int size() { return buckets.size(); }
}
