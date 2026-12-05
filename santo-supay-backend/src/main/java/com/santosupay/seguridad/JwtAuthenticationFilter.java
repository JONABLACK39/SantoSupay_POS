package com.santosupay.seguridad;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
  private final JwtTokenProvider tp;
  private final UserDetailsService uds;
  public JwtAuthenticationFilter(JwtTokenProvider tp, UserDetailsService uds){ this.tp=tp; this.uds=uds; }
  @Override protected boolean shouldNotFilter(HttpServletRequest req){
    String p=req.getServletPath(); return p.startsWith("/api/auth/") || p.startsWith("/h2-console");
  }
  @Override protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain fc) throws ServletException, IOException {
    String h=req.getHeader("Authorization");
    if(StringUtils.hasText(h) && h.startsWith("Bearer ")){
      String j=h.substring(7);
      if(tp.validarToken(j) && SecurityContextHolder.getContext().getAuthentication()==null){
        UserDetails u=uds.loadUserByUsername(tp.obtenerUsernameDelJwt(j));
        UsernamePasswordAuthenticationToken auth=new UsernamePasswordAuthenticationToken(u,null,u.getAuthorities());
        auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));
        SecurityContextHolder.getContext().setAuthentication(auth);
      }
    }
    fc.doFilter(req,res);
  }
}
