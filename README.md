# Enquanto o Prof Não Olhava

Jogo curto de navegador: segure o mouse (ou a barra de espaço) para fazer quatro alunos dançarem. Se o professor virar enquanto a turma dança, a rodada acaba. O placar soma apenas o tempo efetivamente dançando.

## Rodar

```bash
npm install
npm run dev
```

## Regras fixas

- A cada 1 segundo, o professor tem 25% de chance de olhar para a turma.
- Depois de olhar por pelo menos 1 segundo, ele tem 70% de chance de voltar para a lousa a cada 250 ms.
- Aos 3 segundos olhando, ele sempre volta para a lousa.
- As probabilidades nunca mudam: o jogo não fica mais difícil.
- O recorde fica salvo apenas no navegador.

## Verificação

```bash
npm test
npm run build
```
