# Simulador de exame: espada e bastão

SPA em TypeScript, HTML e Tailwind CSS (Vite). O visitante escolhe a arma e o simulador:

1. pede a **apresentação** da arma;
2. pede cada **forma ou golpe** em voz alta (síntese de voz do navegador, pt-BR), mostrando o nome na tela;
3. exibe um **contador circular** com o tempo disponível para cada movimento;
4. permite **finalizar** a qualquer momento.

Pensado para celular (layout mobile first, tela mantida acesa durante a prática).

## Rodar localmente

```bash
npm install
npm run dev
```

## Configurar as formas

Edite `public/config/exercises.json`. Não precisa recompilar o código, só republicar.

```json
{
  "version": "0.1.0",
  "credits": "Seu nome / Seu dojo",
  "weapons": {
    "espada": {
      "title": "Prática de Espada",
      "button": "Prática de Espada",
      "presentation": { "text": "Apresentação da espada", "seconds": 8 },
      "items": [{ "name": "Shomen uchi", "seconds": 6 }]
    }
  }
}
```

Cada chave dentro de `weapons` vira um botão na landing e uma rota `#/pratica/<chave>`.
`seconds` é o tempo que o usuário tem para executar o movimento. `description` é opcional: aparece sob o nome na tela, mas não é falada.

## Publicar no GitHub Pages

1. Envie o código para o branch `main`.
2. Em **Settings → Pages**, escolha **GitHub Actions** como fonte.
3. O workflow em `.github/workflows/deploy.yml` faz o build e o deploy a cada push.

## Observações

- A voz depende das vozes instaladas no aparelho. Em celulares, a fala só é liberada após um toque (o clique nos botões da landing cuida disso).
- O roteamento usa hash (`#/`), por isso funciona no GitHub Pages sem configuração extra.

## Licença

MIT
