package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.ProntuarioDTO;
import veterinario.api.controller.dtos.ProntuarioResponseDTO;
import veterinario.api.controller.dtos.SugestaoDiagnosticoDTO;
import veterinario.api.controller.dtos.VeterinarioResponseDTO;
import veterinario.api.controller.mappers.ProntuarioMapper;
import veterinario.api.entity.Prontuario;
import veterinario.api.service.DiagnosticoIAService;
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
    private final DiagnosticoIAService diagnosticoIAService;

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

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteById(@PathVariable UUID id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/veterinario/{veterinarioId}")
    public ResponseEntity<Page<ProntuarioResponseDTO>> findByVet(@PathVariable UUID veterinarioId, Pageable pg) {
        Page<ProntuarioResponseDTO> page = service.findByVeterinario(veterinarioId, pg)
                .map(mapper::toResponseDto);
        return ResponseEntity.ok(page);
    }

    @PostMapping("/{id}/sugestoes-diagnostico")
    public ResponseEntity<SugestaoDiagnosticoDTO> sugerirDiagnostico(@PathVariable UUID id) {
        return ResponseEntity.ok(diagnosticoIAService.sugerir(id));
    }
}
