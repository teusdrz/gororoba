package br.com.gororoba.server.security;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/**
 * Senhas com PBKDF2-HMAC-SHA256 e sal individual. O custo fica gravado no próprio
 * resultado, então dá para aumentar no futuro sem invalidar as senhas antigas.
 */
public final class PasswordHasher {
    private static final int SALT = 16;
    private static final int KEY_BITS = 256;
    private final int iterations;
    private final SecureRandom random = new SecureRandom();
    private final String decoy;

    public PasswordHasher(int iterations) {
        if (iterations < 1000) throw new IllegalArgumentException("custo baixo demais");
        this.iterations = iterations;
        this.decoy = hash("senha-que-ninguem-usa".toCharArray());
    }

    public String hash(char[] password) {
        byte[] salt = new byte[SALT];
        random.nextBytes(salt);
        Base64.Encoder b64 = Base64.getEncoder().withoutPadding();
        return "pbkdf2$" + iterations + "$" + b64.encodeToString(salt) + "$" + b64.encodeToString(derive(password, salt, iterations));
    }

    public boolean matches(char[] password, String stored) {
        String[] p = stored.split("\\$");
        if (p.length != 4 || !p[0].equals("pbkdf2")) return false;
        byte[] expected = Base64.getDecoder().decode(p[3]);
        return MessageDigest.isEqual(expected, derive(password, Base64.getDecoder().decode(p[2]), Integer.parseInt(p[1])));
    }

    /** Gasta o mesmo tempo de uma conferência real: o atacante não descobre se a conta existe. */
    public void burn(char[] password) { matches(password, decoy); }

    public boolean outdated(String stored) {
        String[] p = stored.split("\\$");
        return p.length != 4 || Integer.parseInt(p[1]) < iterations;
    }

    private static byte[] derive(char[] password, byte[] salt, int iterations) {
        PBEKeySpec spec = new PBEKeySpec(password, salt, iterations, KEY_BITS);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("PBKDF2 indisponível", e);
        } finally {
            spec.clearPassword();
        }
    }
}
