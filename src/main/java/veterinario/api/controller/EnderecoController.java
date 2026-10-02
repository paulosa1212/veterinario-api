package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.EnderecoDTO;
import veterinario.api.controller.mappers.EnderecoMapper;
import veterinario.api.entity.Endereco;
import veterinario.api.service.EnderecoService;

import java.net.URI;

@RestController
@RequestMapping("/enderecos")
@RequiredArgsConstructor
public class EnderecoController {

    private final EnderecoService service;
    private final EnderecoMapper mapper;

    @PostMapping
    public ResponseEntity<Object> save(@RequestBody @Valid EnderecoDTO dto) {
        var endereco = mapper.toEntity(dto);
        service.salvar(endereco);

        URI url = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(endereco.getId())
                .toUri();

        return ResponseEntity.created(url).build();
    }
}
