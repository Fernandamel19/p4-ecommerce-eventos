# ADR 001: Fila de e-mails

## Contexto

A API só respondia o pedido depois de enviar o e-mail. Isso deixava a resposta lenta, e, se o e-mail desse erro, o pedido inteiro dava erro também.

## Decisão

Tiramos o envio de e-mail da API. Agora a API salva o pedido, coloca ele numa lista do Redis com `LPUSH` e já responde. Um worker, em outro container, tira o pedido da lista com `BRPOP` e envia o e-mail.

Usamos uma lista, e não publish/subscribe, por dois motivos:

1. No pub/sub, se o worker estiver desligado, a mensagem se perde. Na lista, o pedido fica guardado esperando o worker voltar.
2. No pub/sub, se tiver dois workers, os dois recebem o mesmo pedido e o cliente ganha dois e-mails. Na lista, o `BRPOP` tira o pedido, então só um worker pega cada pedido.

## Consequências

Pontos bons:

* A API responde mais rápido.
* Um erro no e-mail não derruba mais o pedido.
* Se o worker parar, os e-mails esperam na fila.
* Dá para usar mais de um worker sem repetir e-mail.

Pontos ruins:

* O projeto ficou com mais containers (`redis` e `worker`).
* A resposta da API não mostra mais o link do e-mail.
* Se o envio de um e-mail falhar, ele não é tentado de novo.