package veterinario.api.service;

import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Service;
import veterinario.api.entity.Endereco;
import veterinario.api.exceptions.RegistroNaoEncontradoException;
import veterinario.api.repository.EnderecoRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EnderecoService {

    private final EnderecoRepository enderecoRepository;

    public Endereco salvar(Endereco endereco) {
        return enderecoRepository.save(endereco);
    }

    public void delete(UUID id) {
      enderecoRepository.deleteById(id);
    }

    public List<Endereco> listartodos() {
        return enderecoRepository.findAll();
    }

    public Endereco atualizar(UUID id, Endereco endereco) {
        Endereco endereco1 = enderecoRepository.findById(id)
                .orElseThrow(() -> new RegistroNaoEncontradoException("ID nao encontrado"));

        endereco1.setCidade(endereco.getCidade());
        endereco1.setBairro(endereco.getBairro());
        endereco1.setRua(endereco.getRua());
        endereco1.setNumero(endereco.getNumero());
        endereco1.setComplemento(endereco.getComplemento());
        return enderecoRepository.save(endereco1);

    }

    public Endereco buscarPorId(UUID id){
        Endereco endereco=enderecoRepository.findById(id)
                .orElseThrow(()->new RegistroNaoEncontradoException("ID nao encontrado"));

        return endereco;
    }



}
