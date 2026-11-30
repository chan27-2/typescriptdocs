# Contributing to TypeScript Docs

Thank you for your interest in contributing to TypeScript Docs! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please read and follow our Code of Conduct to keep our community respectful and inclusive.

## How to Contribute

### Reporting Issues

- Check if the issue already exists in our issue tracker
- Use a clear and descriptive title
- Provide detailed steps to reproduce the issue
- Include screenshots if applicable

### Pull Requests

1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature-name`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some feature'`)
5. Push to the branch (`git push origin feature/your-feature-name`)
6. Open a Pull Request

### Documentation Improvements

We especially welcome contributions that:

- Fix typos and grammar
- Improve clarity and readability
- Update outdated information
- Add new examples or explanations
- Translate content to other languages

## Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/typescriptdocs.git
cd typescriptdocs

# Install dependencies
pnpm install

# Start development server
pnpm docs:dev
```

## Writing Pages

- **Titles come from frontmatter.** Set `title` (and a short `oneline` summary, shown under the title). Don't add a `# Heading` at the top; the site renders one for you. Use `##` and `###` for sections so they show up in "On this page".
- **Link to pages on this site** with absolute paths and no extension: `[Narrowing](/handbook/narrowing)`. Dead links fail the build.
- **Code blocks** tagged `ts`, `tsx`, `js` or `jsx` automatically get an "Open in Playground" button. Add `twoslash` (` ```ts twoslash `) to type-check the block and show hover types and errors.
- **Release notes** live at `docs/release-notes/typescript-<major>-<minor>.md` with frontmatter:

  ```yaml
  ---
  version: "7.1"
  released: 2026-10-20   # first stable npm publish
  status: beta           # omit once stable; or `rc`
  title: TypeScript 7.1 Beta
  ---
  ```

  The sidebar, the release timeline, and the homepage all read from these files. There's nothing else to update.

## Style Guide

- Write for someone reading, not skimming: short paragraphs, one idea each.
- Show code before explaining it in the abstract.
- Use clear, concise language and sentence-case headings.

## Review Process

- All submissions require review
- Maintainers may request changes
- Once approved, maintainers will merge your PR

Thank you for contributing to making TypeScript documentation better for everyone! 