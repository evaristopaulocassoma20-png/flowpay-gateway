# Chat de negociação P2P

## Resultado
Depois de encontrar um LP, o cliente pode abrir uma conversa, confirmar que o LP está online, enviar referência/talão, nota e comprovativo de imagem ou PDF. Ao marcar o pagamento como realizado, o LP recebe a operação na fila de validação, revê a conversa e aprova ou recusa. A aprovação actualiza o estado e reflecte o crédito na carteira demonstrativa do cliente.

## Alterações
- Guardar mensagens e dados do comprovativo na negociação demonstrativa, com actualização entre separadores do mesmo navegador.
- Abrir o chat a partir do resultado de procura e da lista de negociações; mostrar estado online e contagem decrescente do prazo.
- No chat do cliente, permitir referência, nota, anexo de imagem/PDF e o comando “Pagamento realizado”; notificar a fila do LP.
- No painel do LP, mostrar sinalização de novo comprovativo, conversa/anexo e comandos para aprovar ou recusar; a aprovação credita uma única vez o saldo demonstrativo.
- Manter o fluxo como demonstração local, sem pagamentos ou transferências reais.

## Verificação
- Testar o percurso cliente → chat/anexo → pagamento realizado → fila do LP → aprovação → crédito visível no cliente.
- Confirmar o temporizador, validação de anexos, sincronização entre separadores, ausência de erros e adaptação ao telemóvel.
