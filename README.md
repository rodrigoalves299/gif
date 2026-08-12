# Dashboard de Ferramentas

Um dashboard simples e rápido para acessar suas ferramentas externas em um só lugar.
Feito com **React + Vite**.

![Feito com React + Vite](https://img.shields.io/badge/React-Vite-6366f1)

## Recursos

- 🔍 **Busca instantânea** — aperte `/` para focar a busca, `Esc` para limpar
- 🗂️ **Categorias** — filtre por grupo (Desenvolvimento, Design, IA, etc.)
- ➕ **Adicionar pela interface** — botão "+ Adicionar" salva links no navegador
- 🌗 **Tema claro/escuro** — alterna e lembra a preferência
- 🖼️ **Ícones automáticos** — usa o favicon do site ou um emoji definido por você

## Como rodar

```bash
npm install     # instala as dependências (uma vez)
npm run dev     # inicia em modo desenvolvimento (http://localhost:5173)
npm run build   # gera a versão de produção na pasta dist/
npm run preview # visualiza o build de produção
```

## Como adicionar/editar ferramentas

Existem **duas formas**:

### 1. Editando o arquivo (lista base, versionada no Git)

Abra [`src/tools.js`](src/tools.js) e edite a lista. Cada item:

```js
{
  name: 'GitHub',                 // obrigatório
  url: 'https://github.com',      // obrigatório
  category: 'Desenvolvimento',    // grupo onde aparece
  desc: 'Repositórios e código',  // opcional
  icon: '🐙',                     // opcional — se omitido, usa o favicon do site
}
```

### 2. Pela interface (rápido, salvo no seu navegador)

Clique em **"+ Adicionar"** no topo. Esses links ficam salvos localmente
(`localStorage`) só no seu navegador e podem ser removidos passando o mouse
sobre o card e clicando no `×`.

> Dica: use o método 1 para os links que a equipe toda compartilha e o
> método 2 para atalhos pessoais.

## Publicar (opcional)

O build é estático (`dist/`), então funciona em qualquer host estático como
GitHub Pages, Netlify ou Vercel. Basta rodar `npm run build` e publicar a
pasta `dist/`.
