package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import veterinario.api.controller.dtos.TutorDTO;
import veterinario.api.entity.Tutor;

@Mapper(componentModel = "spring", uses = EnderecoMapper.class)
public interface TutorMapper {

    Tutor toEntity(TutorDTO dto);
    TutorDTO toDto(Tutor entity);
}
