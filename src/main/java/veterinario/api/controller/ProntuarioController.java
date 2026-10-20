package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.ProntuarioDTO;
import veterinario.api.controller.dtos.ProntuarioResponseDTO;
import veterinario.api.controller.mappers.ProntuarioMapper;
import veterinario.api.service.ProntuarioService;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("prontuarios")
@RequiredArgsConstructor
public class ProntuarioController {
    private final ProntuarioService service;
    private final ProntuarioMapper mapper;

    @PostMapping
    public ResponseEntity<Object> salvar(@RequestBody @Valid ProntuarioDTO dto) {
        var prontuario = mapper.toEntity(dto);
        service.salvar(prontuario);

        URI url = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(prontuario.getId())
                .toUri();
        return ResponseEntity.created(url).build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProntuarioResponseDTO> findById(@PathVariable UUID id) {
        var prontuario = service.findById(id);
        return ResponseEntity.ok(mapper.toResponseDto(prontuario));
    }

    @GetMapping("/pet/{petId}")
    public ResponseEntity<List<ProntuarioResponseDTO>> listarPorPet(@PathVariable UUID petId) {
        List<ProntuarioResponseDTO> prontuarios = service.listarPorPet(petId)
                .stream()
                .map(mapper::toResponseDto)
                .toList();
        return ResponseEntity.ok(prontuarios);
    }

}
