package br.com.gororoba.server.web;

import br.com.gororoba.server.account.AccountService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/** Lê o token "Bearer" e barra corpo grande antes de qualquer processamento. */
public class BearerFilter extends OncePerRequestFilter {
    private static final int MAX_BODY = 16 * 1024;
    private final AccountService accounts;

    public BearerFilter(AccountService accounts) { this.accounts = accounts; }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
        boolean hasBody = "POST".equals(request.getMethod()) || "DELETE".equals(request.getMethod()) || "PUT".equals(request.getMethod());
        if (hasBody && (request.getContentLengthLong() > MAX_BODY || request.getHeader(HttpHeaders.TRANSFER_ENCODING) != null)) {
            response.setStatus(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
            return;
        }
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            String player = accounts.playerOf(header.substring(7));
            if (player != null) {
                SecurityContext context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(new UsernamePasswordAuthenticationToken(player, null, List.of()));
                SecurityContextHolder.setContext(context);
            }
        }
        chain.doFilter(request, response);
    }
}
