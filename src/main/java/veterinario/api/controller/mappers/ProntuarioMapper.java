package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.beans.factory.annotation.Autowired;
import veterinario.api.controller.dtos.ProntuarioDTO;
import veterinario.api.controller.dtos.ProntuarioResponseDTO;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Prontuario;
import veterinario.api.entity.Veterinario;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.PetRepository;
import veterinario.api.repository.VeterinarioRepository;

import java.util.UUID;

@Mapper(componentModel = "spring")
public abstract class ProntuarioMapper {

    @Autowired
    protected PetRepository petRepository;

    @Autowired
    protected VeterinarioRepository veterinarioRepository;

    @Mapping(target = "pet", expression = "java(buscarPet(dto.petId()))")
    @Mapping(target = "veterinario", expression = "java(buscarVeterinario(dto.veterinarioId()))")
    public abstract Prontuario toEntity(ProntuarioDTO dto);

    @Mapping(source = "pet.id", target = "petId")
    @Mapping(source = "veterinario.id", target = "veterinarioId")
    public abstract ProntuarioResponseDTO toResponseDto(Prontuario entity);

    protected Pet buscarPet(UUID petId) {
        return petRepository.findById(petId)
                .orElseThrow(() -> new RegistroNaoEncontradoException("pet nao encontrado"));
    }

    protected Veterinario buscarVeterinario(UUID veterinarioId) {
        return veterinarioRepository.findById(veterinarioId)
                .orElseThrow(() -> new RegistroNaoEncontradoException("veterinario nao encontrado"));
    }
}
