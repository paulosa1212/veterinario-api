package veterinario.api.controller.dtos;

import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.validator.constraints.br.CPF;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record VeterinarioDTO(
        @Size(min = 3, max = 50) @NotBlank String nome,
        @Size(min = 3, max = 30) @NotBlank String crmvt,
        @CPF @NotBlank @Size(min = 11,max = 11,message = "o CPF deve ter 11 digitos e apenas numeros") String cpf,
        @Past @NotNull LocalDate dataNascimento,
        @Size(min = 3, max = 30) @NotBlank String especializacao


) {
}
