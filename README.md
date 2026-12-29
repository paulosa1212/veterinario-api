# ClínicaVet API 🐾

API REST para gestão de uma clínica veterinária, com cadastro de tutores, pets, veterinários e prontuários de atendimento, além de **sugestão de diagnóstico assistida por IA** (Google Gemini).

O projeto também inclui um **front-end estático** (HTML, CSS e JavaScript puro) servido pela própria aplicação Spring Boot, com telas de cadastro, consulta de prontuários e um painel que exibe todas as requisições feitas à API.

![Tela inicial do ClínicaVet](docs/img/inicio.png)

---

## Sumário

- [Descrição do sistema](#descrição-do-sistema)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Endpoints e exemplos](#endpoints-e-exemplos)
- [Front-end](#front-end)
- [Fluxo de sugestão de diagnóstico por IA](#fluxo-de-sugestão-de-diagnóstico-por-ia)
- [Estrutura do projeto](#estrutura-do-projeto)

---

## Descrição do sistema

O sistema cobre o fluxo básico de uma clínica veterinária:

- **Tutores** — responsáveis pelos animais, com lista de telefones e endereço.
- **Pets** — animais atendidos, vinculados a um tutor (espécie, raça, sexo, peso, castração etc.).
- **Veterinários** — profissionais responsáveis pelos atendimentos (CRMVT e CPF únicos).
- **Prontuários** — registro clínico do atendimento: anamnese, exame físico (peso, temperatura, FC, FR, TPC, mucosas, hidratação, escore corporal), diagnóstico, prescrição e orientações ao tutor.
- **Sugestão de diagnóstico com IA** — a partir dos dados clínicos de um prontuário, o Gemini sugere diagnósticos diferenciais com probabilidade e justificativa, exames recomendados, sinais de alerta e observações.

> ⚠️ A sugestão da IA é apenas **apoio à decisão clínica**. As hipóteses devem ser revisadas por um médico veterinário. Somente os dados clínicos do paciente são enviados ao modelo — nenhum dado do tutor (nome, telefone, endereço) é enviado.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Linguagem | Java 21 |
| Framework | Spring Boot 4.1.1 (Web MVC, Validation, Data JPA) |
| Banco de dados | PostgreSQL |
| IA | Spring AI + Google Gemini (`gemini-2.5-flash` por padrão) |
| Mapeamento | MapStruct + Lombok |
| Build | Maven (com wrapper `./mvnw`) |
| Front-end | HTML5, CSS3 e JavaScript ES Modules (sem framework/bundler) |
| Testes | JUnit / Spring Boot Test |

---

## Arquitetura

A aplicação é um monólito em camadas, com o front-end estático servido pelo próprio Spring Boot (mesma origem, sem necessidade de CORS):

```
Navegador (HTML/CSS/JS em src/main/resources/static)
        │  fetch()
        ▼
Controllers REST  ──►  DTOs + MapStruct  ──►  Services  ──►  Repositories (Spring Data JPA)
        │                                        │
        │                                        ├──►  PostgreSQL
        │                                        │
        │                                        └──►  AssistenteDiagnostico (interface)
        │                                                  └── GeminiAssistente (Spring AI)
        ▼
GlobalExceptionHandler (respostas de erro padronizadas)
```

- **`controller`** — endpoints REST, validação de entrada (`@Valid`) e retorno de `Location` nos `POST`.
- **`controller.dtos`** — records de entrada/saída e respostas de erro.
- **`controller.mappers`** — conversão entidade ↔ DTO com MapStruct.
- **`service`** — regras de negócio e orquestração (incluindo `DiagnosticoIAService`).
- **`repository`** — acesso a dados via Spring Data JPA.
- **`entity` / `enuns`** — modelo de domínio e enumerações persistidas como texto.
- **`validator`** — validações de unicidade/negócio (ex.: CPF e CRMVT de veterinário).
- **`ia`** — abstração do provedor de IA (`AssistenteDiagnostico`) e implementação Gemini (`GeminiAssistente`), escolhida pela propriedade `ia.provedor`.
- **`exceptions` + `controller.common.GlobalExceptionHandler`** — exceções de domínio e mapeamento para HTTP padronizado.
- **`static`** — front-end SPA simples com rotas em hash (`#/inicio`, `#/tutores` etc.).

O fluxo completo da integração com IA está documentado em [`docs/fluxograma-integracao-ia.pdf`](docs/fluxograma-integracao-ia.pdf).

---

## Como rodar

### Pré-requisitos

- Java 21+
- PostgreSQL rodando localmente (ou em outro host acessível)
- Maven — opcional, pois o projeto tem o wrapper `./mvnw`
- Para a funcionalidade de IA: uma chave da API do Google Gemini (Google AI Studio)

### 1. Crie o banco de dados

```sql
CREATE DATABASE clinicavet;
```

As tabelas são criadas/atualizadas automaticamente pelo Hibernate (`spring.jpa.hibernate.ddl-auto: update`).

### 2. Configure as variáveis de ambiente

As credenciais não ficam no código; tudo é lido de variáveis de ambiente:

```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=clinicavet
export DB_USERNAME=postgres
export DB_PASSWORD=postgres

# usada pela integração com o Gemini (obrigatória para usar a sugestão de diagnóstico)
export GEMINI_API_KEY="sua-chave-do-google-ai-studio"
# opcional — padrão: gemini-2.5-flash
export GEMINI_MODELO="gemini-2.5-flash"
```

### 3. Execute a aplicação

```bash
./mvnw spring-boot:run
```

A aplicação sobe em `http://localhost:8080`. Abra essa URL no navegador para usar o front-end.

Para gerar o pacote e rodar o JAR:

```bash
./mvnw clean package
java -jar target/api-0.0.1-SNAPSHOT.jar
```

---

## Variáveis de ambiente

| Variável | Obrigatória | Padrão | Descrição |
|---|---|---|---|
| `DB_HOST` | não | `localhost` | Host do PostgreSQL |
| `DB_PORT` | não | `5432` | Porta do PostgreSQL |
| `DB_NAME` | não | `clinicavet` | Nome do banco |
| `DB_USERNAME` | não | `postgres` | Usuário do banco |
| `DB_PASSWORD` | não | `postgres` | Senha do banco |
| `SERVER_PORT` | não | `8080` | Porta HTTP da aplicação |
| `GEMINI_API_KEY` | sim, para IA | — | Chave da API do Google Gemini |
| `GEMINI_MODELO` | não | `gemini-2.5-flash` | Modelo Gemini utilizado |

> O provedor de IA é selecionado em `src/main/resources/application.yaml` pela propriedade `ia.provedor: gemini`. A chave **nunca** deve ser escrita no arquivo de configuração.

---

## Endpoints e exemplos

Base URL local: `http://localhost:8080`

- `POST` retorna `201 Created` com o header `Location` contendo o UUID do recurso criado.
- `PUT` e `DELETE` retornam `204 No Content`.
- Erros seguem o formato `{ "status": 422, "mensagem": "...", "erroCampos": [{ "campo": "...", "mensagem": "..." }] }`.

### Tutores

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/tutores` | Cadastra um tutor |
| `GET` | `/tutores` | Lista todos os tutores |
| `GET` | `/tutores/{id}` | Busca tutor por ID |
| `GET` | `/tutores/por-nome?nome=maria&page=0&size=10&sort=nome,asc` | Busca paginada por nome |
| `GET` | `/tutores/por-data?data=2026-12-29` | Tutores cadastrados em uma data |
| `PUT` | `/tutores/{id}` | Atualiza um tutor |
| `DELETE` | `/tutores/{id}` | Remove um tutor |

**Exemplo — criar tutor**

```bash
curl -X POST http://localhost:8080/tutores \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Maria Silva",
    "telefone": ["(88) 99999-0000"],
    "endereco": {
      "cidade": "Sobral",
      "rua": "Rua das Flores",
      "bairro": "Centro",
      "numero": "123",
      "complemento": "Casa"
    }
  }'
```

**Exemplo — resposta de `GET /tutores/{id}`**

```json
{
  "id": "522b119d-6a4c-4953-bd2b-fbcdfbfad159",
  "nome": "Maria Silva",
  "telefone": ["(88) 99999-0000"],
  "endereco": {
    "cidade": "Sobral",
    "rua": "Rua das Flores",
    "bairro": "Centro",
    "numero": "123",
    "complemento": "Casa"
  },
  "dataCadastro": "2026-12-29"
}
```

### Pets

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/pets` | Cadastra um pet |
| `GET` | `/pets` | Lista todos os pets |
| `GET` | `/pets/{id}` | Busca pet por ID |
| `GET` | `/pets/tutor/{tutorId}` | Lista pets de um tutor |
| `GET` | `/pets/pesquisa?nome=thor&raca=labrador` | Pesquisa por nome e/ou raça (filtros opcionais) |
| `PUT` | `/pets/{id}` | Atualiza um pet |
| `DELETE` | `/pets/{id}` | Remove um pet |

**Exemplo — criar pet**

```bash
curl -X POST http://localhost:8080/pets \
  -H "Content-Type: application/json" \
  -d '{
    "especie": "CANINA",
    "raca": "Labrador",
    "sexo": "MACHO",
    "dataNascimento": "2022-05-10",
    "castrado": "Sim",
    "nome": "Thor",
    "corPelagem": "Caramelo",
    "peso": 28.5,
    "tutorId": "522b119d-6a4c-4953-bd2b-fbcdfbfad159"
  }'
```

Valores aceitos:

- `especie`: `CANINA`, `FELINA`, `AVE`, `ROEDOR`, `REPTIL`, `OUTRA`
- `sexo`: `MACHO`, `FEMEA`

### Veterinários

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/veterinarios` | Cadastra um veterinário |
| `GET` | `/veterinarios` | Lista todos os veterinários |
| `GET` | `/veterinarios/{id}` | Busca veterinário por ID |
| `GET` | `/veterinarios/por-nome?nome=ana&page=0&size=10&sort=nome,asc` | Busca paginada por nome |
| `PUT` | `/veterinarios/{id}` | Atualiza um veterinário |
| `DELETE` | `/veterinarios/{id}` | Remove um veterinário |

**Exemplo — criar veterinário**

```bash
curl -X POST http://localhost:8080/veterinarios \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Ana Souza",
    "crmvt": "12345",
    "cpf": "52998224725",
    "dataNascimento": "1988-04-12",
    "especializacao": "Clínica médica"
  }'
```

> CPF (`@CPF`) e CRMVT precisam ser válidos e únicos; duplicidades retornam `409 Conflict`.

### Prontuários

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/prontuarios` | Registra um atendimento |
| `GET` | `/prontuarios/{id}` | Busca prontuário por ID |
| `GET` | `/prontuarios/pet/{petId}` | Lista prontuários de um pet |
| `GET` | `/prontuarios/veterinario/{veterinarioId}?page=0&size=10&sort=dataAtendimento,desc` | Lista paginada por veterinário |
| `DELETE` | `/prontuarios/{id}` | Remove um prontuário |
| `POST` | `/prontuarios/{id}/sugestoes-diagnostico` | Gera sugestão de diagnóstico com IA para o prontuário |

> Não há endpoint para listar todos os prontuários: a consulta é sempre por pet, por veterinário (paginada) ou por ID.

**Exemplo — criar prontuário**

```bash
curl -X POST http://localhost:8080/prontuarios \
  -H "Content-Type: application/json" \
  -d '{
    "petId": "5f750c05-8b46-4a2e-9d0a-0a481964dcf1",
    "veterinarioId": "3190be94-4e06-4626-b377-df1bd823c631",
    "dataAtendimento": "2026-12-29",
    "tipoAtendimento": "CONSULTA",
    "queixaPrincipal": "Diarreia há 2 dias",
    "anamnese": "Paciente com diarreia pastosa, apetite reduzido, sem vômitos. Ambiente externo livre.",
    "medicamentoEmUso": null,
    "alimentacao": "Ração seca",
    "peso": 28.5,
    "temperatura": 38.5,
    "frequenciaCardiaca": 90,
    "frequenciaRespiratoria": 24,
    "tpc": 2,
    "mucosas": "NORMOCORADAS",
    "hidratacao": "NORMAL",
    "escoreCorporal": 5,
    "exameFisicoObservacoes": "Abdômen sensível à palpação",
    "diagnosticoPresuntivo": null,
    "diagnosticoDefinitivo": null,
    "examesSolicitados": null,
    "prescricao": null,
    "orientacaoTutor": null
  }'
```

Campos obrigatórios: `petId`, `veterinarioId`, `dataAtendimento` (presente ou passado), `tipoAtendimento`, `queixaPrincipal`, `anamnese`, `peso`, `frequenciaCardiaca`, `frequenciaRespiratoria`.

Valores aceitos:

- `tipoAtendimento`: `CONSULTA`, `RETORNO`, `EMERGENCIA`, `VACINACAO`, `EXAME`, `CIRURGIA`
- `mucosas`: `NORMOCORADAS`, `HIPOCORADAS`, `ICTERICAS`, `CIANOTICAS`, `CONGESTAS`
- `hidratacao`: `NORMAL`, `DESIDRATACAO_LEVE`, `MODERADA`, `GRAVE`

**Exemplo — resposta de `GET /prontuarios/pet/{petId}`**

```json
[
  {
    "id": "0ad0ceb9-cd35-48dc-8678-d4e9737c635b",
    "petId": "5f750c05-8b46-4a2e-9d0a-0a481964dcf1",
    "veterinarioId": "3190be94-4e06-4626-b377-df1bd823c631",
    "dataAtendimento": "2026-10-30",
    "tipoAtendimento": "CONSULTA",
    "queixaPrincipal": "sem se alimentar e com diarreia",
    "anamnese": "aparentemente saldavel mas esta com bastante diarreia...",
    "medicamentoEmUso": null,
    "alimentacao": "ração úmida e água de coco",
    "peso": 15.500,
    "temperatura": null,
    "frequenciaCardiaca": 11,
    "frequenciaRespiratoria": 7,
    "tpc": 10,
    "mucosas": "CIANOTICAS",
    "hidratacao": "DESIDRATACAO_LEVE",
    "escoreCorporal": 5,
    "exameFisicoObservacoes": null,
    "diagnosticoPresuntivo": null,
    "diagnosticoDefinitivo": null,
    "examesSolicitados": null,
    "prescricao": null,
    "orientacaoTutor": null,
    "dataCadastro": "2026-10-30"
  }
]
```

### Códigos de erro

| Status | Quando acontece |
|---|---|
| `404 Not Found` | Registro não encontrado (`RegistroNaoEncontradoException`) |
| `409 Conflict` | Registro duplicado ou operação não permitida (ex.: excluir tutor com pets) |
| `422 Unprocessable Entity` | Erro de validação de campos (`MethodArgumentNotValidException`) |
| `503 Service Unavailable` | Serviço de IA indisponível (chave inválida, cota, rede) |

---

## Front-end

O front-end fica em `src/main/resources/static` e é servido automaticamente em `http://localhost:8080`. É uma SPA em JavaScript puro com rotas em hash:

- `#/inicio` — visão geral com contadores e atalhos
- `#/tutores` — cadastro, edição, busca e exclusão de tutores
- `#/pets` — cadastro, edição, busca e exclusão de pets
- `#/veterinarios` — cadastro, edição, busca e exclusão de veterinários
- `#/prontuarios` — criação, consulta (por pet, por veterinário ou por ID), detalhes e exclusão de prontuários

Todas as chamadas passam por `js/api.js` e aparecem no painel **Requisições** (canto inferior esquerdo), com método, URL, status, tempo de resposta e o JSON enviado/recebido — útil para testar e demonstrar a API.

| Tutores | Pets |
|---|---|
| ![Tela de tutores](docs/img/tutores.png) | ![Tela de pets](docs/img/pets.png) |

| Veterinários | Prontuários |
|---|---|
| ![Tela de veterinários](docs/img/veterinarios.png) | ![Tela de prontuários](docs/img/prontuarios.png) |

---

## Fluxo de sugestão de diagnóstico por IA

Na tela de prontuários, abra um atendimento e clique em **Sugerir diagnóstico (IA)**. O fluxo é:

1. O front-end chama `POST /prontuarios/{id}/sugestoes-diagnostico`.
2. `DiagnosticoIAService` busca o prontuário e o pet associado.
3. Apenas os dados clínicos (espécie, raça, sexo, castração, nascimento, queixa, anamnese, medicamentos, alimentação, exame físico, exames já solicitados) são montados em texto — **nenhum dado do tutor é enviado**.
4. O texto é enviado ao `AssistenteDiagnostico` configurado (`GeminiAssistente`), junto com as instruções de sistema que pedem diagnósticos diferenciais ordenados do mais provável ao menos provável, com justificativa, exames recomendados, sinais de alerta e observações, em português do Brasil.
5. O Spring AI usa o DTO `SugestaoDiagnosticoDTO` para gerar um JSON Schema e forçar a resposta estruturada do Gemini (inclusive o enum de probabilidade `ALTA`, `MEDIA`, `BAIXA`).
6. A resposta é exibida no prontuário. Se o Gemini falhar ou não responder, a API retorna `503` com a mensagem `"servico de IA indisponivel, tente novamente"` e o front mostra um alerta.

![Sugestão de diagnóstico exibida no prontuário](docs/img/ia-sugestao.png)

*Exemplo ilustrativo da tela de sugestão de diagnóstico (resposta de exemplo renderizada pelo front-end).*

**Exemplo de requisição**

```bash
curl -X POST http://localhost:8080/prontuarios/0ad0ceb9-cd35-48dc-8678-d4e9737c635b/sugestoes-diagnostico
```

**Exemplo de resposta**

```json
{
  "diagnosticos": [
    {
      "doenca": "Gastroenterite aguda",
      "probabilidade": "ALTA",
      "justificativa": "Diarreia e inapetência recentes, com desidratação leve..."
    },
    {
      "doenca": "Parasitose gastrointestinal",
      "probabilidade": "MEDIA",
      "justificativa": "Quadro de diarreia em paciente com acesso ao ambiente externo..."
    }
  ],
  "examesRecomendados": [
    "Hemograma completo",
    "Perfil bioquímico (ALT, AST, ureia, creatinina)",
    "Exame coproparasitológico"
  ],
  "sinaisDeAlerta": [
    "Vômitos persistentes",
    "Letargia acentuada",
    "Sangue nas fezes"
  ],
  "observacoes": "Temperatura corporal não informada; aferição auxilia na diferenciação..."
}
```

Detalhes da implementação:

- A interface `AssistenteDiagnostico` permite trocar o provedor sem alterar o serviço; a implementação ativa é escolhida por `@ConditionalOnProperty` com `ia.provedor=gemini` no `application.yaml`.
- As instruções do sistema estão em `DiagnosticoIAService.INSTRUCOES`; a montagem do texto clínico em `montarTexto`.
- A chave da API vem de `GEMINI_API_KEY`; o modelo pode ser trocado por `GEMINI_MODELO`.

---

## Estrutura do projeto

```
.
├── docs/
│   ├── fluxograma-integracao-ia.pdf   # fluxograma do fluxo de IA
│   └── img/                           # capturas de tela usadas neste README
├── src/
│   ├── main/
│   │   ├── java/veterinario/api/
│   │   │   ├── ApiApplication.java
│   │   │   ├── controller/            # endpoints REST, DTOs, mappers e handler global de erros
│   │   │   ├── entity/                # Tutor, Pet, Veterinario, Prontuario, Endereco
│   │   │   ├── enuns/                 # Especie, Sexo, TipoAtendimento, Mucosas, Hidratacao
│   │   │   ├── exceptions/            # exceções de domínio
│   │   │   ├── ia/                    # AssistenteDiagnostico + GeminiAssistente (Spring AI)
│   │   │   ├── repository/            # Spring Data JPA
│   │   │   ├── service/               # regras de negócio (inclui DiagnosticoIAService)
│   │   │   └── validator/             # validações de negócio
│   │   └── resources/
│   │       ├── application.yaml       # configuração (lê variáveis de ambiente)
│   │       └── static/                # front-end HTML/CSS/JS
│   └── test/java/veterinario/api/     # testes
├── pom.xml
├── mvnw / mvnw.cmd
└── README.md
```
