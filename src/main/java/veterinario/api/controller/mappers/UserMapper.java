package veterinario.api.controller.mappers;

import org.mapstruct.Mapper;
import veterinario.api.controller.dtos.UserDTOEntrda;
import veterinario.api.controller.dtos.UserDTOSaida;
import veterinario.api.entity.User;

@Mapper(componentModel = "spring")
public interface UserMapper {

    User toEntity(UserDTOEntrda dtoEntrda);
    UserDTOSaida toDto(User user);
}
