package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.beans.factory.annotation.Autowired;
import veterinario.api.controller.dtos.PetDTO;
import veterinario.api.controller.dtos.PetResponseDTO;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Tutor;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.TutorRepository;

import java.util.UUID;

@Mapper(componentModel = "spring")
public abstract class PetMapper {

    @Autowired
    protected TutorRepository repository;

    @Mapping(target = "tutor", expression = "java(buscarTutor(dto.tutorId()))")
    public abstract Pet toEntity(PetDTO dto);

    @Mapping(source = "tutor.id", target = "tutorId")
    public abstract PetResponseDTO toResponseDto(Pet entity);

    protected Tutor buscarTutor(UUID tutorId) {
        return repository.findById(tutorId)
                .orElseThrow(() -> new RegistroNaoEncontradoException("tutor nao encontrado"));
    }
}
