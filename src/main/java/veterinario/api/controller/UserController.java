package veterinario.api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import veterinario.api.controller.dtos.UserDTOEntrda;
import veterinario.api.controller.mappers.UserMapper;
import veterinario.api.controller.mappers.VeterinarioMapper;
import veterinario.api.service.UserService;

import java.net.URI;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService service;
    private final UserMapper mapper;
    private final VeterinarioMapper veterinarioMapper;


    // cadastro publico: cria o login e o perfil do veterinario numa unica requisicao
    @PostMapping
    public ResponseEntity<Object> salvar(@RequestBody @Valid UserDTOEntrda dto) {
        var user = mapper.toEntity(dto);
        var veterinario = veterinarioMapper.toEntity(dto.veterinario());
        service.cadastrarVeterinario(user, veterinario);
        URI url = ServletUriComponentsBuilder
                .fromCurrentContextPath()
                .path("/veterinarios/me")
                .build()
                .toUri();
        return ResponseEntity.created(url).build();

    }
}
