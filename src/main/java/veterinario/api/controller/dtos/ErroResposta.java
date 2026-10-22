package veterinario.api.controller.dtos;

import org.springframework.http.HttpStatus;

import java.util.List;

public record ErroResposta(int status, String mensagem, List<ErroCampo> erroCampos) {

    public static ErroResposta erropadrao() {
        return new ErroResposta(HttpStatus.BAD_REQUEST.value(), "ERRO", List.of());
    }

    public static ErroResposta conflict() {
        return new ErroResposta(HttpStatus.CONFLICT.value(), "ERRO DE CONFLITO", List.of());
    }
    public static ErroResposta naoEncontrado(){
        return new ErroResposta(HttpStatus.NOT_FOUND.value(), "nao encontrado",List.of());
    }

}
