# Defensys

Jogo narrativo de segurança digital do Projeto de Extensão do IFPR, Campus Pinhais. A história se passa na Farol Serviços de TI, uma empresa fictícia.

## Como jogar

Abra **index.html** no navegador. O jogo roda com os arquivos desta pasta e pode ser usado offline. Os links para as referências precisam de internet.

Preencha apelido, nome do cachorro, profissão e altura com dados inventados. Os três últimos valem uma vida cada. Escolha seu perfil nos cartões e compare as barras de atributos. O perfil muda seu tempo de resposta.
 
No início de cada caso, uma janela explica o ataque e mostra quais dados estão em jogo. Toque em **Ler alerta** para olhar as pistas e em **Iniciar o relógio** quando estiver pronto. Você pode responder com toque, mouse ou teclas **1**, **2** e **3**. As escolhas e o feedback ficam no histórico do chat.

Em **Configurações**, você pode ligar os efeitos sonoros, aumentar o texto, reduzir as animações e dar 50% a mais de tempo para responder. Use as opções de tempo antes de iniciar o relógio.

Os dados fictícios e o progresso duram apenas até a partida ser reiniciada ou a página ser fechada ou recarregada. As preferências ficam na sessão do navegador quando o armazenamento da sessão está disponível.

## Regras

- As quatro fases iniciais usam 9,5 s + 1 s por ponto do atributo-chave − 0,7 s por ponto do atributo-penalidade, com mínimo de 4 s e máximo de 18 s antes do ajuste de acessibilidade.
- Some 2 segundos por pergunta ao tempo base de cada caso. O tempo estendido é aplicado depois desse acréscimo.
- O ransomware tem duas decisões com o mesmo relógio e, por isso, ganha 4 segundos no total. Uma falha ou o tempo esgotado encerra a fase e consome uma vida.
- Ao terminar as duas primeiras fases com exatamente uma perda, o jogador recupera a vida perdida. Isso libera o selo Segunda Chance.
- O último confronto tem 15 s de base, ou 17 s com O Simpático. Com o acréscimo por pergunta, são 17 s ou 19 s antes do ajuste de acessibilidade. Uma falha consome todas as vidas restantes. Ambos os desfechos explicam a manipulação.
- A vitória gera o certificado simbólico Guardião Digital Defensys, disponível para baixar em PNG.

## Onde fazer alterações

| O que editar | Onde mexer |
| --- | --- |
| Perfis, abertura, falas das fases, perguntas e respostas | `conteudo.js`. Cada alternativa tem um texto e o campo `correta`. |
| Duração, corações e selos | `regras.js`. Os valores ajustáveis do relógio ficam em `TEMPO`. |
| Fluxo da conversa, cadastro e configurações | `jogo.js`. O fluxo passa por `mostrarEntrada`, `abrirFase`, `lerAlerta`, `mostrarReacao` e `mostrarResultado`. |
| Cores, layout e animações | `styles.css`. As paletas de cada caso ficam nos seletores `data-stage` e `data-scene`. |
| Ícones, botões e corações desenhados | `elementos.js`. |
| Texto e desenho do PNG do certificado | `certificado.js`. |
| Estrutura da página e imagens | `index.html` e `assets/`. |

Depois de editar, salve e recarregue o `index.html` no navegador.

## Oficina e diagnóstico

1. Convide de três a cinco pessoas de fora da equipe para um teste inicial. Registre o tempo total da partida, os pontos em que surgiram dúvidas e se o tempo de leitura das opções foi suficiente.
2. Em oficina, apresente a situação de abertura e explique que os dados são inventados. Ative o tempo estendido para a demonstração, se for útil para o grupo.
3. Aplique perguntas semelhantes antes e depois da atividade. As perguntas abaixo podem ser copiadas para o formulário da equipe. Se a proposta for comparar o desempenho individual, use um código aleatório da atividade. Para comparar a turma, basta contar acertos por pergunta em cada momento.
4. Após o jogo, converse sobre os sinais que fizeram as pessoas desconfiar e sobre como verificariam o pedido fora do jogo.

### Perguntas de diagnóstico

1. Uma mensagem diz que seu cadastro expira hoje e inclui um link. Como você confirma se é verdadeira?
2. Um computador da escola pede resgate para liberar arquivos. Qual ação ajuda a conter o incidente e como você avisa a equipe?
3. O portal ficou fora do ar durante um pico de acessos de várias fontes. Quais sinais você registraria antes de acionar a infraestrutura?
4. Um app de timer pede acesso a todos os seus arquivos. O que você faria antes de instalar?
5. Um colega conhecido pede dados pessoais com urgência por mensagem. Como você verifica se o pedido faz sentido?

Conte como resposta adequada, respectivamente, verificar por um canal oficial conhecido, isolar da rede e avisar a equipe por outro aparelho, registrar horário e serviços afetados junto com o pico observado, interromper a instalação e conferir origem e permissões, e confirmar o pedido independentemente antes de compartilhar.

