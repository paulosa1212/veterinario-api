package veterinario.api.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import veterinario.api.enuns.Especie;
import veterinario.api.enuns.Sexo;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "pets")
@NoArgsConstructor
@Getter
@Setter
public class Pet {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Enumerated(EnumType.STRING)
    private Especie especie;
    private String raca;
    @Enumerated(EnumType.STRING)
    private Sexo sexo;
    @Column(name = "data_nascimento")
    private String dataNascimento;
    private String castrado;

    @Column(nullable = false)
    private String nome;
    @Column(name = "cor_pelagem")
    private String corPelagem;
    @Column(nullable = false, precision = 6, scale = 3)
    private BigDecimal peso;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tutor_id")
    private Tutor tutor;
    @OneToMany(mappedBy = "pet")
    private List<Prontuario> prontuarios;
}
