## 1. Introdução.

Sistemas contemporâneos com o passar do tempo, cada vez mais exigem novas e diversas tecnologias e funcionalidades embutidas, multitarefa, processamento simultâneo, segurança, escalabilidade, etc. Dentro desse conjunto de demandas, surge também a necessidade da comunicação bidirecional permitindo troca de dados entre cliente e servidor em tempo-real e com baixa latência.

Para que tudo isso funcione, existem conjuntos de regras que compõem essas funcionalidades, esses conjuntos de regras na engenharia de software nós chamamos de “protocolo”, nesse artigo vamos falar sobre um dos protocolos de comunicação bidirecional e uma técnica que simula uma indisponibilidade para manter uma conexão HTTP. Além disso, também discutiremos sobre handshakes.

Esse conteúdo surgiu a partir das minhas revisões sobre comunicação em tempo real.

## 2. O que é Long Polling?

De forma breve, Long Polling é uma técnica que utiliza o protocolo de comunicação HTTP(HyperText Transfer Protocol). A ideia por trás da técnica é: Um cliente quer verificar a alteração de algum dado dentro do nosso servidor, nosso cliente enviaria a requisição e o servidor retornaria a resposta apenas se ocorresse algum evento nesse dado em específico, ou seja, o servidor mantém a conexão aberta fazendo com que a resposta apenas retornasse quando houvesse mudança nos dados.

Agora, você pode se perguntar o porquê dessa “técnica”, vamos usar o mesmo exemplo citado no [StackOverFlow](https://pt.stackoverflow.com/questions/254506/o-que-%C3%A9-long-polling):

> “Imagine 1.000 usuários conectados. Em 5 segundos, 1.000 requisições serão enviadas para o mesmo *endpoint*. Após mais 5 segundos, mais 1.000 e assim por diante. Dependendo da arquitetura da aplicação, isso começa a sobrecarregar o servidor. Especificamente aquele *endpoint*.”

Ao invés do cliente enviar diversas requisições desnecessárias a API/Endpoint para checar mudanças, ele solicita apenas uma e aguarda a resposta.

![Diagrama de sequência do Long Polling: o cliente envia Request 1 e o servidor retorna Response 1 somente quando há mudança nos dados; depois vêm Request 2 e Response 2](/images/posts/websockets-vs-long-polling-1.png)

## 3. O que são WebSockets?

Não, não é quando criamos aplicações com meias. O WebSocket surge para resolver ou mitigar as limitações do Long Polling. WebSocket é um protocolo de comunicação bidirecional, permite assim, a transferência de dados entre cliente e servidor de forma contínua e persistente enquanto houver conexão, além disso, ele é Full-duplex que diferente do protocolo HTTP(Half-duplex) significa que o servidor envia e recebe dados ao mesmo tempo.

### 3.1 Como funciona o handshake inicial.

A conexão inicial ou handshake inicial como o próprio nome já diz é quando se estabelece a comunicação entre cliente e servidor, o fluxo resumidamente funciona da seguinte forma: Cliente → Servidor envia uma requisição de método HTTP - GET, solicita Upgrade para alteração do protocolo de comunicação entre eles(cliente e servidor); Servidor → Cliente retorna uma resposta, caso aceite a solicitação feita pelo cliente, retorna na resposta o status code 101 Switching Protocols(Troca de Protocolo) e chaves (Sec-WebSocket-Key: Accept) que confirmam autenticidade; Após isso a conexão é estabelecida e a comunicação altera com sucesso para bidirecional.

Vale a ressalva, Cliente é sempre quem faz uma requisição e Servidor é sempre quem responde a essa requisição, isso significa que um “cliente” não precisa ser necessariamente o usuário final. Por exemplo, um servidorA que faz uma requisição a um outro servidorB no ponto de vista do servidorB o servidorA é seu cliente.

### 3.2 Vantagens e Desvantagens:

- Vantagens: baixa latência, comunicação fluida, ideal para tempo real.
- Limitações: maior complexidade e requisitos de infraestrutura.

![Diagrama de sequência do WebSockets: conexão (connect), trocas de Request/Response contínuas entre cliente e servidor e desconexão (disconnect)](/images/posts/websockets-vs-long-polling-2.png)

## 4. Conclusão

O objetivo geral desse pequeno artigo foi revisar alguns conceitos fundamentais da cadeira de Redes de Computadores abordando técnicas e protocolos usados em comunicação em tempo real. Se você deseja se aprofundar nos conceitos vistos aqui, deixo algumas referências, blogs e materiais que podem te ajudar além do meu repositório no GitHub que serviu como base para esse artigo:

- https://pt.wikipedia.org/wiki/Handshake
- https://pt.stackoverflow.com/questions/181115/o-que-significa-handshake
- https://en.wikipedia.org/wiki/WebSocket
- https://ably.com/topic/long-polling
- https://www.pubnub.com/guides/long-polling
- https://github.com/FelipeRicardo5/api-payments-sockets
