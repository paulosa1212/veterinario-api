package veterinario.api.controller.dtos;

import veterinario.api.enuns.Role;

import java.util.UUID;

public record UserDTOSaida(
        UUID id,
        String login,
        Role role
) {
}
