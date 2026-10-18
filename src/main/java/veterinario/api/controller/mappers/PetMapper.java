package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.beans.factory.annotation.Autowired;
import veterinario.api.controller.dtos.PetDTO;
import veterinario.api.entity.Pet;
import veterinario.api.repository.TutorRepository;

@Mapper(componentModel = "spring")
public abstract class PetMapper {

    @Autowired
    protected TutorRepository repository;

    @Mapping(target = "tutor", expression = "java(repository.findById(dto.tutorId()).orElse(null))")
    public abstract Pet toEntity(PetDTO dto);

    @Mapping(source = "tutor.id", target = "tutorId")
    public abstract PetDTO toDto(Pet entity);
}
