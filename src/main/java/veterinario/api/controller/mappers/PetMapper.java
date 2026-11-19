package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.beans.factory.annotation.Autowired;
import veterinario.api.controller.dtos.PetDTO;
import veterinario.api.controller.dtos.PetResponseDTO;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Tutor;
import veterinario.api.service.TutorService;

import java.util.UUID;

@Mapper(componentModel = "spring")
public abstract class PetMapper {

    @Autowired
    protected TutorService tutorService;

    @Mapping(target = "tutor", expression = "java(buscarTutor(dto.tutorId()))")
    public abstract Pet toEntity(PetDTO dto);

    @Mapping(source = "tutor.id", target = "tutorId")
    public abstract PetResponseDTO toResponseDto(Pet entity);

    // so aceita tutores do veterinario logado
    protected Tutor buscarTutor(UUID tutorId) {
        return tutorService.findById(tutorId);
    }
}
