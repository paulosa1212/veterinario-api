package veterinario.api.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import veterinario.api.enuns.Hidratacao;
import veterinario.api.enuns.Mucosas;
import veterinario.api.enuns.TipoAtendimento;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "prontuarios")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Prontuario {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)


    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "veterinario_id", nullable = false)
    private Veterinario veterinario;

    @Column(name = "data_atendimento")
    private LocalDate dataAtendimento;

    @Enumerated(EnumType.STRING)
    private TipoAtendimento tipoAtendimento;
    @Column(name = "queixa_principal", length = 255)
    private String queixaPrincipal;
    @Column(columnDefinition = "TEXT")
    private String anamnese;
    @Column(name = "medicamento_em_uso")
    private String medicamentoEmUso;

    private String alimentacao;
    @Column(precision = 6, scale = 3)
    private BigDecimal peso;
    @Column(precision = 3, scale = 1)
    private BigDecimal temperatura;

    @Column(name = "frequencia_cardiaca")
    private Integer frequenciaCardiaca;
    @Column(name = "frequencia_respiratoria")
    private Integer frequenciaRespiratoria;

    private Integer tpc;
    @Enumerated(EnumType.STRING)
    private Mucosas mucosas;
    @Enumerated(EnumType.STRING)
    private Hidratacao hidratacao;
    @Column(name = "escore_corporal")
    private Integer escoreCorporal;
    @Column(name = "exame_fisico_observacoes", columnDefinition = "TEXT")
    private String exameFisicoObservacoes;
    @Column(name = "diagnostico_presuntivo",length = 500)
    private String diagnosticoPresuntivo;
    @Column(name = "diagnostico_definitivo",length = 500)
    private String diagnosticoDefinitivo;
    @Column(name = "exames_solicitados",columnDefinition = "TEXT")
    private String examesSolicitados;
    @Column(columnDefinition = "TEXT")
    private String prescricao;
    @Column(name = "orientacao_tutor",columnDefinition = "TEXT")
    private String orientacaoTutor;

    @CreationTimestamp()
    @Column(name = "data_cadastro", updatable = false)
    private LocalDate dataCadastro;


}
