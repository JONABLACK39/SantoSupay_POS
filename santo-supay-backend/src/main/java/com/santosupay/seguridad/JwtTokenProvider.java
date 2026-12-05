package com.santosupay.seguridad;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
@Component
public class JwtTokenProvider {
  private final SecretKey key;
  private final long expirationMs;
  public JwtTokenProvider(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expiration-ms}") long expirationMs){
    this.key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.expirationMs=expirationMs;
  }
  public String generarToken(Authentication auth){
    Date a=new Date();
    return Jwts.builder().subject(auth.getName()).issuedAt(a).expiration(new Date(a.getTime()+expirationMs)).signWith(key).compact();
  }
  public String obtenerUsernameDelJwt(String token){
    return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject();
  }
  public boolean validarToken(String token){
    try{ Jwts.parser().verifyWith(key).build().parseSignedClaims(token); return true; }catch(Exception e){ return false; }
  }
}
