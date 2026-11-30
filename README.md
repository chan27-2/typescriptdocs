# TypeScript Docs

Readable, up-to-date TypeScript documentation at [typescriptdocs.com](https://typescriptdocs.com).

- **The Handbook, Reference, Modules, Declaration Files and tsconfig docs**, with type hovers and inline compiler errors on code samples (via twoslash).
- **Every release from 1.1 to the current beta**, on a searchable timeline: type a feature name to see when it landed.
- **"Open in Playground" on every TypeScript/JavaScript sample.**
- Fast local search (<kbd>⌘</kbd> <kbd>K</kbd>), light and dark themes, and an [`llms.txt`](https://typescriptdocs.com/llms.txt) index.

A weekly GitHub Action watches npm for new TypeScript releases and opens a PR with the new release-notes page.

## Development

```bash
pnpm install
pnpm docs:dev      # local dev server
pnpm docs:build    # production build (fails on dead links)
pnpm docs:preview  # serve the build
```

Built with [VitePress](https://vitepress.dev) and a custom theme in `docs/.vitepress/theme`. Release metadata comes from the frontmatter of `docs/release-notes/*.md` (see `docs/.vitepress/releases.ts`).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE). Not affiliated with Microsoft.
