package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.EnderecoDTO;
import veterinario.api.controller.mappers.EnderecoMapper;
import veterinario.api.entity.Endereco;
import veterinario.api.service.EnderecoService;

import java.net.URI;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/enderecos")
@RequiredArgsConstructor
public class EnderecoController {

    private final EnderecoService service;
    private final EnderecoMapper mapper;





    @PutMapping("{id}")
    public ResponseEntity<EnderecoDTO> atualizar(@PathVariable UUID id, @RequestBody @Valid EnderecoDTO dto) {
        Endereco endereco = mapper.toEntity(dto);
        service.atualizar(id, endereco);
        return ResponseEntity.noContent().build();

    }

}
