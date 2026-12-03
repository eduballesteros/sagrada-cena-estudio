import { mkdir, readFile, writeFile, readdir, copyFile } from 'node:fs/promises';
await mkdir('public/design-system', { recursive: true });
for (const file of await readdir('design-system')) {
  let content = await readFile('design-system/' + file, 'utf8');
  content = content.replaceAll('../public/images/', '/images/').replaceAll('../public/fonts/', '/fonts/').replaceAll('../src/styles/variables.css', '/tokens.css').replaceAll('../DESIGN.md', '/DESIGN.md').replaceAll('../.agents/skills/sagrada-cena-design/SKILL.md', '/skill.md');
  await writeFile('public/design-system/' + file, content);
}
await copyFile('DESIGN.md', 'public/DESIGN.md');
await copyFile('.agents/skills/sagrada-cena-design/SKILL.md', 'public/skill.md');
await copyFile('src/styles/variables.css', 'public/tokens.css');
await import('./guia-comunicacion.mjs');
