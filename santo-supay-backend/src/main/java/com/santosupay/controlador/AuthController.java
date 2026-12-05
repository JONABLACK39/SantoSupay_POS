package com.santosupay.controlador;
import com.santosupay.seguridad.JwtTokenProvider;
import org.springframework.http.*;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/auth")
public class AuthController {
  private final AuthenticationManager am; private final JwtTokenProvider tp;
  public AuthController(AuthenticationManager am, JwtTokenProvider tp){this.am=am;this.tp=tp;}
  public static class LoginRequest { private String username; private String password; public String getUsername(){return username;} public void setUsername(String u){this.username=u;} public String getPassword(){return password;} public void setPassword(String p){this.password=p;} }
  public static class JwtResponse { private String token; private String tipo; private String username; public JwtResponse(String token, String tipo, String username){this.token=token;this.tipo=tipo;this.username=username;} public String getToken(){return token;} public String getTipo(){return tipo;} public String getUsername(){return username;} }
  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginRequest req){
    try {
      Authentication auth=am.authenticate(new UsernamePasswordAuthenticationToken(req.getUsername(),req.getPassword()));
      return ResponseEntity.ok(new JwtResponse(tp.generarToken(auth),"Bearer",auth.getName()));
    } catch (AuthenticationException e) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error","Credenciales invalidas"));
    }
  }
}
