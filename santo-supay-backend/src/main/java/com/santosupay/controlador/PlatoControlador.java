package com.santosupay.controlador;
import com.santosupay.modelo.Plato;
import com.santosupay.repositorio.PlatoRepositorio;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/platos")
public class PlatoControlador {
  private final PlatoRepositorio repo;
  public PlatoControlador(PlatoRepositorio repo){this.repo=repo;}
  @GetMapping public List<Plato> listar(){return repo.findAll();}
  @PostMapping public Plato crear(@RequestBody Plato p){p.setId(null); if(p.getDisponible()==null) p.setDisponible(true); return repo.save(p);}
  @Bean CommandLineRunner seed(PlatoRepositorio r){ return args -> { if(r.count()==0){
    Plato p1=new Plato(); p1.setNombre("Puca Picante"); p1.setDescripcion("Tradicional plato ayacuchano con papa, mani y sazon regional"); p1.setPrecio(19.0); p1.setDisponible(true);
    Plato p2=new Plato(); p2.setNombre("Mondongo Ayacuchano"); p2.setDescripcion("Sopa tradicional ayacuchana preparada a fuego lento"); p2.setPrecio(19.0); p2.setDisponible(true);
    Plato p3=new Plato(); p3.setNombre("Chorrizo Ayacuchano"); p3.setDescripcion("Especialidad regional ayacuchana al estilo Santo Supay"); p3.setPrecio(25.0); p3.setDisponible(true);
    Plato p4=new Plato(); p4.setNombre("Caldo de Gallina"); p4.setDescripcion("Caldo sustancioso tradicional con fideos, huevo y papa"); p4.setPrecio(20.0); p4.setDisponible(true);
    Plato p5=new Plato(); p5.setNombre("Chicharron"); p5.setDescripcion("Trozo dorado y jugoso con guarnicion tradicional"); p5.setPrecio(25.0); p5.setDisponible(true);
    Plato p6=new Plato(); p6.setNombre("Adobo Ayacuchanos"); p6.setDescripcion("Adobo tradicional de la region con especias andinas"); p6.setPrecio(25.0); p6.setDisponible(true);
    r.saveAll(List.of(p1,p2,p3,p4,p5,p6));
  }}; }
}
