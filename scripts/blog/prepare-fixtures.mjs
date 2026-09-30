import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function prepareFixtures() {
  const labels = {
    fr: ['Article de recette', 'Contenu technique destiné à vérifier le blog, sans publication éditoriale.', 'Cette introduction sert à vérifier la lecture du contenu Markdown.', 'La synthèse est générée depuis les données.', 'Les ressources restent accessibles gratuitement.', 'Suite de la lecture', 'Un paragraphe avec **du texte en gras** et un lien vers les [ressources](/fr/ressources).'],
    en: ['Test article', 'Technical content for testing the blog, not for editorial publication.', 'This introduction helps check how Markdown content is displayed.', 'The summary is generated from the data.', 'Learning resources remain freely accessible.', 'Continue reading', 'A paragraph with **bold text** and a link to [resources](/en/resources).'],
    it: ['Articolo di prova', 'Contenuto tecnico per verificare il blog, non destinato alla pubblicazione editoriale.', 'Questa introduzione serve a verificare la lettura del contenuto Markdown.', 'La sintesi è generata dai dati.', 'Le risorse didattiche restano gratuite.', 'Prosegui la lettura', 'Un paragrafo con **testo in grassetto** e un link alle [risorse](/it/risorse).'],
  };
  for (const [lang, count] of [['fr', 26], ['en', 14], ['it', 1]]) {
    const [title, description, intro, point1, point2, heading, body] = labels[lang];
    const dir = `.blog-test/content/${lang}`;
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync('src/assets/logo.png', `${dir}/image.png`);
    for (let i = 1; i <= count; i++) {
      const number = String(i).padStart(2, '0');
      const frontmatter = { title: `${title} ${number}`, description, date: `2026-09-${number}`, slug: `recette-${number}`, lang,
        categories: i % 2 ? ['formation', 'reflexion'] : ['formation'], tags: ['recette'], keyPoints: [point1, point2] };
      const yaml = Object.entries(frontmatter).map(([key, value]) => `${key}: ${key === 'date' ? value : JSON.stringify(value)}`).join('\n');
      fs.writeFileSync(`${dir}/${number}.md`, `---\n${yaml}\n---\n${intro}\n\n## ${heading}\n\n${body}\n\n- ${point1}\n- ${point2}\n\n![La Formation pour Tous](./image.png)\n`);
    }
  }
  console.log('Fixtures isolées : 26 FR, 14 EN, 1 IT dans .blog-test/content. Aucun article éditorial ajouté.');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) prepareFixtures();
