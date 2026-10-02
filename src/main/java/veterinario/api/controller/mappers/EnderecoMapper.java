package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import veterinario.api.controller.dtos.EnderecoDTO;
import veterinario.api.entity.Endereco;

@Mapper(componentModel = "spring")
public interface EnderecoMapper {
    EnderecoDTO toDto(Endereco endereco);
    Endereco toEntity(EnderecoDTO dto);
}
