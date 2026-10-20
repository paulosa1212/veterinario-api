package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import veterinario.api.controller.dtos.TutorDTO;
import veterinario.api.controller.dtos.TutorResponseDTO;
import veterinario.api.entity.Tutor;

@Mapper(componentModel = "spring", uses = EnderecoMapper.class)
public interface TutorMapper {

    Tutor toEntity(TutorDTO dto);
    TutorResponseDTO toResponseDto(Tutor entity);
}
