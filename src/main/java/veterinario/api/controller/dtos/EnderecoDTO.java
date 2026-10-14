package veterinario.api.controller.dtos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EnderecoDTO(
      @NotBlank(message = "campo obrigatorio") @Size(min = 3,max = 50,message = "tamanho fora do padrao") String cidade,
      @NotBlank(message = "campo obrigatorio") @Size(min = 3,max = 30,message = "tamanho fora do padrao") String rua,
      @NotBlank(message = "campo obrigatorio")@Size(min = 3,max = 30,message = "tamanho fora do padrao") String bairro,
      @NotBlank(message = "campo obrigatorio") @Size(min = 1,max =10,message = "tamanho fora do padrao") String numero,
      @Size(max = 60) String complemento


) {
}
