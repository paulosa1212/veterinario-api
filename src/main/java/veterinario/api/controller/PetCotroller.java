package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.PetDTO;
import veterinario.api.controller.dtos.PetResponseDTO;
import veterinario.api.controller.mappers.PetMapper;
import veterinario.api.entity.Pet;
import veterinario.api.entity.Tutor;
import veterinario.api.service.PetService;

import java.net.URI;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/pets")
@RequiredArgsConstructor
public class PetCotroller {

    private final PetService service;
    private final PetMapper mapper;


    @PostMapping
    public ResponseEntity<Object> salvar(@RequestBody @Valid PetDTO dto) {
        var pet = mapper.toEntity(dto);
        service.salvar(pet);

        URI URL = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(pet.getId())
                .toUri();
        return ResponseEntity.created(URL).build();
    }

    @GetMapping
    public ResponseEntity<List<PetResponseDTO>> listarTodos() {
        List<PetResponseDTO> petDTOS = service.listarTodos()
                .stream()
                .map(mapper::toResponseDto
                )
                .toList();

        return ResponseEntity.ok(petDTOS);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletPorId(@PathVariable UUID id) {
        service.deletar(id);

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> atualizar(@PathVariable UUID id, @RequestBody @Valid PetDTO dto) {
        var pet = service.atualizar(id, mapper.toEntity(dto));
        return ResponseEntity.noContent().build();

    }

    @GetMapping("/tutor/{tutorId}")
    public ResponseEntity<List<PetResponseDTO>> listarPorTutor(@PathVariable("tutorId") UUID id) {
        List<PetResponseDTO> petResponseDTOS = service
                .listarPorTutor(id)
                .stream()
                .map(mapper::toResponseDto)
                .toList();
        return ResponseEntity.ok(petResponseDTOS);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PetResponseDTO> findById(@PathVariable UUID id) {
        final var byId = service.findById(id);
        return ResponseEntity.ok(mapper.toResponseDto(byId));
    }

    @GetMapping("/pesquisa")
    public ResponseEntity<List<PetResponseDTO>> buscaExample(@RequestParam(value = "raca", required = false) String raca,
                                                             @RequestParam(value = "nome", required = false) String nome) {

        List<Pet> pets = service.pesquisaExample(raca, nome);
        List<PetResponseDTO> petResponseDTOS = pets.stream()
                .map(mapper::toResponseDto)
                .toList();
        return ResponseEntity.ok(petResponseDTOS);

    }
}
