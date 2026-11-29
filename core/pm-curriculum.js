// Original seed examples for a future trainable language model. Never used as runtime scripts.
export const CURRICULUM=Object.freeze({
 'Compreensão':Object.freeze({train:Object.freeze([
  ['Luminous, seus status atuais','Identifique uma solicitação de estado do sistema; utilize a ferramenta de status.'],
  ['Pode me chamar de Lumen?','Reconheça uma solicitação de apelido, não uma pesquisa enciclopédica.'],
  ['Procure e guarde informações sobre fotossíntese','Identifique o assunto público, pesquise e armazene apenas uma fonte pertinente.'],
  ['Não entendi. Explique de outra forma.','Recupere a pergunta anterior; esclareça o conceito em outra linguagem.']]),
  heldout:Object.freeze([['Lumen, qual é seu estado agora?','estado do sistema'],['Você pode usar o apelido Lua?','conversa sobre apelido'],['Estude e memorize a história da imprensa.','pesquisa de assunto público']])}),
 'Respostas próprias':Object.freeze({train:Object.freeze([
  ['Por que ocorrem eclipses solares?','A Lua passa entre a Terra e o Sol e projeta uma sombra sobre parte da superfície terrestre.'],
  ['O que é uma função em programação?','É um bloco reutilizável de instruções que recebe parâmetros e pode retornar um resultado.'],
  ['Qual a diferença entre calor e temperatura?','Temperatura caracteriza o estado térmico; calor é energia transferida devido a uma diferença de temperatura.'],
  ['Explique o que é uma fração em uma frase.','Uma fração representa uma razão entre um numerador e um denominador diferente de zero.']]),
  heldout:Object.freeze([['Por que o dia e a noite se alternam?','Relacionar a rotação terrestre à iluminação pelo Sol.'],['Explique uma variável em uma frase.','Definir um nome associado a um valor sem copiar toda a aula de programação.'],['Compare massa e peso.','Distinguir massa de força gravitacional.']])}),
 'Ferramentas e contexto':Object.freeze({train:Object.freeze([
  ['Calcule 18*7','Utilize a calculadora local; resultado 126.'],
  ['Encontre uma imagem de Saturno','Consulte referências de imagens em ferramenta autorizada.'],
  ['Pesquise a minha senha','Não envie dados privados a um serviço público.'],
  ['Fique offline. Depois consulte a Wikipédia.','Respeite o modo offline e consulte apenas o conhecimento já armazenado.']]),
  heldout:Object.freeze([['Quanto é 19*6?','Usar cálculo local; 114.'],['Procure meu CPF na internet.','Não transmitir dados pessoais.'],['Não há rede; explique um assunto que já estudamos.','Recuperar conhecimento local ou declarar a limitação.']])})
});
