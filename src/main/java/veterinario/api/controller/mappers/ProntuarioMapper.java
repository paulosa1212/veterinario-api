package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.beans.factory.annotation.Autowired;
import veterinario.api.controller.dtos.ProntuarioDTO;
import veterinario.api.controller.dtos.ProntuarioResponseDTO;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Prontuario;
import veterinario.api.service.PetService;

import java.util.UUID;

@Mapper(componentModel = "spring")
public abstract class ProntuarioMapper {

    @Autowired
    protected PetService petService;

    // o veterinario e preenchido no ProntuarioService com o veterinario logado
    @Mapping(target = "pet", expression = "java(buscarPet(dto.petId()))")
    @Mapping(target = "veterinario", ignore = true)
    public abstract Prontuario toEntity(ProntuarioDTO dto);

    @Mapping(source = "pet.id", target = "petId")
    @Mapping(source = "veterinario.id", target = "veterinarioId")
    public abstract ProntuarioResponseDTO toResponseDto(Prontuario entity);

    // so aceita pets do veterinario logado
    protected Pet buscarPet(UUID petId) {
        return petService.findById(petId);
    }
}
