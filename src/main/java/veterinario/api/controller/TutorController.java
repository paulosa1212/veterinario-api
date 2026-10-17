package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.TutorDTO;
import veterinario.api.controller.mappers.TutorMapper;
import veterinario.api.service.TutorService;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/tutores")
@RequiredArgsConstructor
public class TutorController {
    private final TutorService service;
    private final TutorMapper mapper;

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
    public ResponseEntity<Page<TutorDTO>> consultaPaginada(@RequestParam String nome, Pageable pg) {
        Page<TutorDTO> page = service.consultaPaginada(nome, pg)
                .map(mapper::toDto);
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

}
