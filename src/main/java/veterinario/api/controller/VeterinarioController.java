package veterinario.api.controller;

import jakarta.persistence.Id;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.VeterinarioDTO;
import veterinario.api.controller.dtos.VeterinarioResponseDTO;
import veterinario.api.controller.mappers.VeterinarioMapper;
import veterinario.api.entity.Veterinario;
import veterinario.api.service.VeterinarioService;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/veterinarios")
@RequiredArgsConstructor
public class VeterinarioController {
    private final VeterinarioService service;
    private final VeterinarioMapper mapper;

    // o cadastro de veterinario agora e feito em POST /users, junto com o login

    @GetMapping("/me")
    @PreAuthorize("")
    public ResponseEntity<VeterinarioResponseDTO> meuPerfil() {
        return ResponseEntity.ok(mapper.toResponseDto(service.meuPerfil()));
    }

    @PutMapping("/me")
    public ResponseEntity<Void> atualizarMeuPerfil(@RequestBody @Valid VeterinarioDTO dto) {
        service.atualizarMeuPerfil(mapper.toEntity(dto));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/por-nome")
    public ResponseEntity<Page<VeterinarioResponseDTO>> consultaPaginada(@RequestParam String nome, Pageable pg) {
        Page<VeterinarioResponseDTO> page = service.consutaPaginada(nome, pg)
                .map(mapper::toResponseDto);
        return ResponseEntity.ok(page);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteById(@PathVariable UUID id) {
        service.deleteById(id);

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> atualizarPorId(@PathVariable UUID id, @RequestBody @Valid VeterinarioDTO dto) {
        var vet = service.atualizarPorId(id, mapper.toEntity(dto));
        return ResponseEntity.noContent().build();

    }

    @GetMapping("/{id}")
    public ResponseEntity<VeterinarioResponseDTO> findById(@PathVariable UUID id) {
        var vet = service.findById(id);
        return ResponseEntity.ok(mapper.toResponseDto(vet));
    }

    @GetMapping
    public ResponseEntity<List<VeterinarioResponseDTO>> findAll() {
        List<VeterinarioResponseDTO> vets = service.findAll().stream()
                .map(mapper::toResponseDto)
                .toList();
        return ResponseEntity.ok(vets);
    }


}
