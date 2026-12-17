// Tudo que muda no dia a dia da clínica fica aqui.
// Fontes: horários do comunicado da clínica (Instagram, 24/08/2026); avaliações do Google (dez/2026);
// sinais de alerta do post de 01/07/2026.
export const ZAP = '5587988120592';
// nome, hora em que abre, hora em que fecha
export const HORARIOS = {
  semana: [['Pet shop', 8, 18], ['Clínica', 9, 18], ['Plantão', 18, 22]],
  sabado: [['Pet shop', 8, 14], ['Clínica', 9, 13]],
};
export const SINAIS = [
  ['Vômito que se repete', 'Um episódio sozinho pode não ser grave. Repetido, com apatia, sangue ou dificuldade para comer, precisa de avaliação.'],
  ['Parou de comer', 'Mais de 24 horas sem comer, ou nenhum interesse pela comida, pede investigação.'],
  ['Dificuldade para respirar', 'Respiração acelerada ou com esforço nunca espera. Pode ser coração, pulmão ou obstrução.'],
  ['Diarreia que não passa', 'Depois de 24 horas há risco de desidratação, ainda mais em filhotes e idosos.'],
  ['Mudou de comportamento', 'Quieto demais, escondido, agressivo, sonolento ou com dor ao andar e ao toque.'],
];
export const AVALIACOES = [
  ['taciane rodrigues', 'Amei o atendimento dos funcionários e o ambiente é maravilhoso, todos os profissionais são atenciosos e de extrema excelência!'],
  ['Janie Neves', 'Levei dois dogs para vacinar e fiquei satisfeita com o atendimento e carinho com os animais!'],
  ['IndyMaria', 'Espaço bacana para o pet e profissionais muito atenciosos! Legal o parquinho para pets'],
  ['Paulo Daniel Duarte', 'Carinho e dedicação a todos os pacientes!!'],
  ['May Vargas', 'É sempre uma experiência incrível! Maya e Zaya amam toda equipe e se sentem felizes e em casa'],
  ['Gabriela Loal', 'O melhor de Petrolina, e com atendimento especializado pra Felinos'],
];
export const SERVICOS = ['Consulta', 'Vacina', 'Exames', 'Cirurgia', 'Banho e tosa', 'Ração e petiscos', 'Medicamentos'];
