package veterinario.api.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "enderecos")
@NoArgsConstructor
@Getter
@Setter
public class Endereco {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(nullable = false, length = 50)
    private String cidade;
    @Column(nullable = false, length = 50)
    private String rua;
    @Column(nullable = false, length = 30)
    private String bairro;
    @Column(nullable = false, length = 10)
    private String numero;
    @Column( length =60)
    private String complemento;


}
