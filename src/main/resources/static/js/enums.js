// Rótulos para os enums da API (pacote veterinario.api.enuns)

export const ESPECIE = {
  CANINA: 'Canina',
  FELINA: 'Felina',
  AVE: 'Ave',
  ROEDOR: 'Roedor',
  REPTIL: 'Réptil',
  OUTRA: 'Outra',
};

export const SEXO = {
  MACHO: 'Macho',
  FEMEA: 'Fêmea',
};

export const TIPO_ATENDIMENTO = {
  CONSULTA: 'Consulta',
  RETORNO: 'Retorno',
  EMERGENCIA: 'Emergência',
  VACINACAO: 'Vacinação',
  EXAME: 'Exame',
  CIRURGIA: 'Cirurgia',
};

export const MUCOSAS = {
  NORMOCORADAS: 'Normocoradas',
  HIPOCORADAS: 'Hipocoradas',
  ICTERICAS: 'Ictéricas',
  CIANOTICAS: 'Cianóticas',
  CONGESTAS: 'Congestas',
};

export const HIDRATACAO = {
  NORMAL: 'Normal',
  DESIDRATACAO_LEVE: 'Desidratação leve',
  MODERADA: 'Moderada',
  GRAVE: 'Grave',
};

// "castrado" é String na API; o front padroniza os valores em SIM / NAO
export const CASTRADO = {
  SIM: 'Sim',
  NAO: 'Não',
};

export const PROBABILIDADE = {
  ALTA: 'Alta',
  MEDIA: 'Média',
  BAIXA: 'Baixa',
};

export const ESCORE_CORPORAL = Object.fromEntries(
  Array.from({ length: 9 }, (_, i) => [String(i + 1), `${i + 1} / 9`]),
);

export function rotulo(mapa, valor) {
  if (valor === null || valor === undefined || valor === '') return '—';
  return mapa[valor] ?? String(valor);
}
