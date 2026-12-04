'use strict';

const referencias = {
  golpes: ['CERT.br · Golpes: Não se Deixe Enganar', 'https://cartilha.cert.br/fasciculos/golpes/fasciculo-golpes.pdf'],
  malware: ['CERT.br · Códigos Maliciosos', 'https://cartilha.cert.br/fasciculos/codigos-maliciosos/fasciculo-codigos-maliciosos.pdf'],
  ransomware: ['CISA · Guia de ransomware (em inglês)', 'https://www.cisa.gov/sites/default/files/publications/CISA_MS-ISAC_Ransomware%20Guide_S508C_.pdf'],
  ddos: ['Canadian Centre for Cyber Security · Guia de DDoS (em inglês)', 'https://www.cyber.gc.ca/en/guidance/distributed-denial-of-service-attacks-prevention-and-preparation-itsap80110']
};

const atributos = { inteligencia: 'Inteligência', forca: 'Força', carisma: 'Carisma', agilidade: 'Agilidade' };

// Ajuste aqui os atributos de cada perfil. Os valores são exibidos de 0 a 10.
const perfis = {
  mente: {
    nome: 'A Mente',
    icone: 'search',
    descricao: 'Repara nos detalhes.',
    pontos: { inteligencia: 9, forca: 3, carisma: 5, agilidade: 3 }
  },
  musculo: {
    nome: 'O Músculo',
    icone: 'shield',
    descricao: 'Mantém a calma sob pressão.',
    pontos: { inteligencia: 3, forca: 9, carisma: 3, agilidade: 5 }
  },
  simpatico: {
    nome: 'O Simpático',
    icone: 'chat',
    descricao: 'Percebe as intenções por trás das palavras.',
    pontos: { inteligencia: 5, forca: 3, carisma: 9, agilidade: 3 }
  },
  velocidade: {
    nome: 'A Velocidade',
    icone: 'bolt',
    descricao: 'Age rápido quando é preciso.',
    pontos: { inteligencia: 3, forca: 5, carisma: 3, agilidade: 9 }
  }
};

// A ordem dos dados define a posição dos corações e a perda quando o alvo já saiu.
const dados = {
  cachorro: { nome: 'Nome do cachorro', exemplo: 'Pixel' },
  profissao: { nome: 'Profissão', exemplo: 'Jardinagem lunar' },
  altura: { nome: 'Altura', exemplo: '1,87 m' }
};

const roteiro = {
  abertura: {
    id: 'farol',
    titulo: 'Seu primeiro turno',
    icone: 'shield',
    ambiente: 'Suporte da Farol',
    retrato: 'Otávio, o tutor do suporte, com cabelo branco e bigode',
    chamada: 'A Farol é uma empresa fictícia de tecnologia. Ela ajuda escolas e pequenos negócios quando seus computadores ou sites dão problema.'
  },
  boasVindas: 'Oi! Sou o Otávio, do suporte. É seu primeiro dia aqui. Fica comigo que eu te mostro como cuidar dos chamados.'
};

// A ordem desta lista é a ordem dos casos no turno. A opção correta tem correta: true.
const fases = [
  {
    id: 'phishing',
    titulo: 'Phishing',
    retrato: 'Peixe verde que usa um envelope como isca',
    icone: 'mail',
    ambiente: 'Confirmação de acesso',
    chamada: 'Uma mensagem na caixa de entrada pede uma confirmação urgente.',
    chave: 'inteligencia',
    penalidade: 'agilidade',
    vida: 'cachorro',
    tutor: 'Bora lá, {nome}! Chegou um e-mail com o nome da Farol. Os nossos terminam em @farol.example. Compare com quem mandou esse.',
    pista: 'Phishing é uma mensagem falsa que imita alguém de confiança para fazer você clicar num link ou entregar dados.',
    cena: {
      titulo: 'Confirmação de acesso',
      linhas: [
        ['De', 'Suporte Farol <suporte@cadastro.example>']
      ],
      corpo: 'Confirme o cadastro pelo link ainda hoje para liberar seu acesso.'
    },
    perguntas: [
      {
        texto: 'Esse e-mail parece falso. O que você faz?',
        opcoes: [
          { texto: 'Clico no link do e-mail.', correta: false },
          { texto: 'Confiro o pedido pelo site oficial da Farol.', correta: true },
          { texto: 'Respondo ao e-mail com meus dados.', correta: false }
        ]
      }
    ],
    feedback: 'O e-mail dizia ser da Farol, mas o endereço terminava em @cadastro.example. Abra o site oficial por conta própria para checar o pedido.',
    dicas: ['Confira o endereço completo de quem enviou.', 'Acesse o serviço pelo endereço conhecido ou pelo aplicativo oficial.', 'Avise o suporte se receber uma mensagem suspeita.'],
    fonte: 'golpes'
  },
  {
    id: 'ransomware',
    titulo: 'Ransomware',
    retrato: 'Monstro cadeado que prende pastas com correntes',
    icone: 'lock',
    ambiente: 'Arquivos bloqueados',
    chamada: 'O computador do atendimento exibe um pedido de resgate.',
    chave: 'agilidade',
    penalidade: 'forca',
    vida: 'profissao',
    tutor: 'A equipe da escola que atendemos chamou. Um computador travou e apareceu uma mensagem cobrando dinheiro. Você tem um celular para pedir ajuda.',
    pista: 'Ransomware é um programa que trava arquivos e cobra dinheiro para liberar o acesso.',
    cena: {
      titulo: 'Computador da escola',
      linhas: [
        ['Arquivos', 'Bloqueados'],
        ['Wi-Fi', 'Ligado']
      ],
      corpo: 'Na tela: pague o resgate para recuperar seus arquivos.'
    },
    perguntas: [
      {
        texto: 'O computador travou. O que fazer primeiro?',
        opcoes: [
          { texto: 'Abrir os arquivos de novo.', correta: false },
          { texto: 'Colocar um pen drive.', correta: false },
          { texto: 'Desligar o Wi-Fi do computador.', correta: true }
        ]
      },
      {
        texto: 'O Wi-Fi está desligado. Como você pede ajuda?',
        opcoes: [
          { texto: 'Uso o celular para avisar a equipe de TI.', correta: true },
          { texto: 'Ligo o Wi-Fi do computador e mando um e-mail.', correta: false },
          { texto: 'Peço ajuda a quem cobra o resgate.', correta: false }
        ]
      }
    ],
    feedback: 'Tirar o computador da internet ajuda a impedir que o ataque se espalhe. Use outro aparelho para avisar a equipe de TI.',
    dicas: ['Desconecte o aparelho afetado da rede.', 'Relate o que observou por um canal conhecido.', 'Mantenha backups separados e teste a restauração.'],
    fonte: 'ransomware'
  },
  {
    id: 'ddos',
    titulo: 'DDoS',
    retrato: 'Enxame azul que sobrecarrega um servidor',
    icone: 'pulse',
    ambiente: 'Portal fora do ar',
    chamada: 'O portal da Farol caiu em meio a um pico de acessos.',
    chave: 'forca',
    penalidade: 'inteligencia',
    vida: 'profissao',
    tutor: 'A escola usa o site da Farol para abrir chamados de ajuda. Agora o site caiu. O painel mostra a hora e o número de acessos.',
    pista: 'No DDoS, muitos aparelhos mandam acessos ao mesmo tempo. É como uma multidão na porta de uma loja: quem precisa entrar fica do lado de fora.',
    cena: {
      titulo: 'Portal da Farol',
      linhas: [
        ['Estado', 'Fora do ar'],
        ['Acessos', 'Muito acima do normal'],
        ['Origem', 'Muitas fontes ao mesmo tempo'],
        ['Início do pico', '14h32']
      ],
      corpo: ''
    },
    perguntas: [
      {
        texto: 'O site caiu às 14h32. O que você faz?',
        opcoes: [
          { texto: 'Peço a todo mundo para tentar de novo.', correta: false },
          { texto: 'Só espero o site voltar.', correta: false },
          { texto: 'Aviso a equipe de TI e digo o horário da queda.', correta: true }
        ]
      }
    ],
    feedback: 'Muitos acessos de uma vez podem ser a causa. O horário e o que você viu no painel ajudam a equipe de TI a investigar.',
    dicas: ['Registre o horário, os serviços afetados e o que o painel mostrou.', 'Acione o responsável por infraestrutura ou o provedor.', 'Siga o plano de resposta da organização.'],
    fonte: 'ddos'
  },
  {
    id: 'malware',
    titulo: 'Malware',
    retrato: 'Criatura roxa que sai de um pacote de instalação',
    icone: 'box',
    ambiente: 'Instalação pendente',
    chamada: 'O temporizador está pronto para instalar e pede acesso ao aparelho.',
    chave: 'carisma',
    penalidade: 'agilidade',
    vida: 'altura',
    tutor: 'Que turno corrido! Hora de fazer uma pausa. Separei um app que apita quando o intervalo acaba. Confia em mim, pode instalar.',
    pista: 'Malware é um programa feito para roubar dados ou causar danos. Às vezes ele vem disfarçado de um app comum.',
    cena: {
      titulo: 'Instalar temporizador',
      linhas: [
        ['Origem', 'Pasta de indicações'],
        ['Permissão', 'Exibir notificações'],
        ['Permissão', 'Ler e enviar todos os arquivos']
      ],
      corpo: ''
    },
    perguntas: [
      {
        texto: 'O app só conta o tempo. Qual pedido é estranho?',
        opcoes: [
          { texto: 'Avisar quando a pausa acabar.', correta: false },
          { texto: 'Ler e mandar meus arquivos.', correta: true },
          { texto: 'Mostrar quanto tempo falta.', correta: false }
        ]
      }
    ],
    feedback: 'Um app que só marca o tempo não precisa dos seus arquivos. Cancele a instalação e confira de onde veio o app.',
    dicas: ['Prefira fontes oficiais ou ferramentas aprovadas pela organização.', 'Leia as permissões e confirme pedidos incomuns.', 'Mantenha o sistema e as ferramentas de proteção atualizados.'],
    fonte: 'malware'
  },
  {
    id: 'final',
    titulo: 'Engenharia social',
    retrato: 'Otávio com expressão hostil e olhos em brasa',
    icone: 'chat',
    ambiente: 'Conversa privada',
    chamada: 'O turno está acabando. Otávio manda uma última mensagem no privado.',
    pista: 'Engenharia social é quando alguém usa pressa, medo ou confiança para convencer você a fazer algo, como entregar seus dados.',
    perguntas: [
      {
        texto: 'Otávio pediu seus dados com pressa. O que você faz?',
        opcoes: [
          { texto: 'Mando os dados agora.', correta: false },
          { texto: 'Confirmo o pedido por outro canal da Farol.', correta: true },
          { texto: 'Mando só um dado para ajudar.', correta: false }
        ]
      }
    ],
    feedback: 'Otávio queria que você confiasse nele e decidisse depressa. Antes de mandar dados, confirme o pedido por um contato oficial que você já conhece.',
    dicas: ['Confirme pedidos incomuns por um canal oficial que você já conhece.', 'Compartilhe apenas dados necessários para uma finalidade confirmada.', 'Procure a equipe responsável se a mensagem parecer suspeita.'],
    fonte: 'golpes'
  }
];

const selos = [
  ['vigilante', 'Guardião Vigilante', 'Concluir sem perder vidas.', 'shield'],
  ['chance', 'Segunda Chance', 'Recuperar uma vida após as duas primeiras fases.', 'pulse'],
  ['sobrevivente', 'Sobrevivente', 'Vencer com uma única vida restante.', 'bolt'],
  ['mente', 'Mente Brilhante', 'Acertar Phishing com A Mente.', 'search']
];
