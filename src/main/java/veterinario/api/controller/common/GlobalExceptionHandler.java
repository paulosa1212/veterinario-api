package veterinario.api.controller.common;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import veterinario.api.controller.dtos.ErroCampo;
import veterinario.api.controller.dtos.ErroResposta;
import veterinario.api.exceptions.IAIndisponivelException;
import veterinario.api.exceptions.OperacaoNaoPermitidaException;
import veterinario.api.exceptions.RegistroDuplicadoException;
import veterinario.api.exceptions.RegistroNaoEncontradoException;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
    public ErroResposta valid(MethodArgumentNotValidException e) {
        List<FieldError> errors = e.getFieldErrors();
        List<ErroCampo> erroCampos = errors.stream()
                .map(fieldError -> new ErroCampo(fieldError.getField(), fieldError.getDefaultMessage()))
                .toList();
        return new ErroResposta(HttpStatus.UNPROCESSABLE_ENTITY.value(), "erro de validaçao", erroCampos);

    }


    @ExceptionHandler(RegistroDuplicadoException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErroResposta conflict(RegistroDuplicadoException e) {
        return new ErroResposta(HttpStatus.CONFLICT.value(), e.getMessage(), List.of());
    }

    @ExceptionHandler(OperacaoNaoPermitidaException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErroResposta operacaoNaoPermitida(OperacaoNaoPermitidaException e) {
        return new ErroResposta(HttpStatus.CONFLICT.value(), e.getMessage(), List.of());
    }

    @ExceptionHandler(RegistroNaoEncontradoException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErroResposta registroNaoEncontrado(RegistroNaoEncontradoException e) {
        return new ErroResposta(HttpStatus.NOT_FOUND.value(), e.getMessage(), List.of());
    }

    @ExceptionHandler(IAIndisponivelException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    public ErroResposta iaIndisponivel(IAIndisponivelException e) {
        return new ErroResposta(HttpStatus.SERVICE_UNAVAILABLE.value(), e.getMessage(), List.of());
    }


}
