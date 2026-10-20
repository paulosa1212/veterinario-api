package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.TutorDTO;
import veterinario.api.controller.dtos.TutorResponseDTO;
import veterinario.api.controller.mappers.EnderecoMapper;
import veterinario.api.controller.mappers.TutorMapper;
import veterinario.api.entity.Tutor;
import veterinario.api.service.TutorService;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/tutores")
@RequiredArgsConstructor
public class TutorController {
    private final TutorService service;
    private final TutorMapper mapper;
    private final EnderecoMapper enderecoMapper;

    @PostMapping
    public ResponseEntity<Object> save(@RequestBody @Valid TutorDTO dto) {
        var tutor = mapper.toEntity(dto);
        service.salvar(tutor);

        URI url = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(tutor.getId())
                .toUri();
        return ResponseEntity.created(url).build();
    }

    @GetMapping("/por-nome")
    public ResponseEntity<Page<TutorResponseDTO>> consultaPaginada(@RequestParam String nome, Pageable pg) {
        Page<TutorResponseDTO> page = service.consultaPaginada(nome, pg)
                .map(mapper::toResponseDto);
        return ResponseEntity.ok(page);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteById(@PathVariable UUID id) {
        service.deleteById(id);

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> atualizarPorId(@PathVariable UUID id, @RequestBody @Valid TutorDTO dto) {
        service.atualizarPorId(id, mapper.toEntity(dto));
        return ResponseEntity.noContent().build();

    }

    @GetMapping("/por-data")
    public ResponseEntity<List<TutorResponseDTO>> buscaPorData(@RequestParam LocalDate data) {
        var date = service.buscaPorDataCdastro(data);
        List<TutorResponseDTO> tutorDTOS = date
                .stream().map(mapper::toResponseDto).toList();
        return ResponseEntity.ok(tutorDTOS);


    }

    @GetMapping("/{id}")
    public ResponseEntity<TutorResponseDTO> findById(@PathVariable UUID id) {
        var tutor = service.findById(id);

        return ResponseEntity.ok(mapper.toResponseDto(tutor));

    }

    @GetMapping
    public ResponseEntity<List<TutorResponseDTO>> findAll() {
        List<Tutor> list = service.findAll();
        List<TutorResponseDTO> tutorDTOS = list.stream().map(mapper::toResponseDto).toList();
        return ResponseEntity.ok(tutorDTOS);
    }

}
