package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import veterinario.api.controller.dtos.VeterinarioDTO;
import veterinario.api.entity.Veterinario;

@Mapper(componentModel = "spring")
public interface VeterinarioMapper {

    Veterinario toEntity(VeterinarioDTO dto);
    VeterinarioDTO toDto(Veterinario entity);
}
