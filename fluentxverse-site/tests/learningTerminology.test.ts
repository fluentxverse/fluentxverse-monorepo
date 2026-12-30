import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { learningCategoryLabel } from '../../shared/learningTerminology';

const root = path.resolve(import.meta.dir, '../..');
const isStandaloneSite = existsSync(path.join(root, 'SOURCE.json'))
  && JSON.parse(readFileSync(path.join(root, 'SOURCE.json'), 'utf8')).app === 'fluentxverse-site';
const sourceRoots = isStandaloneSite ? ['fluentxverse-site/src', 'shared'] : [
  'fluentxverse-site/src',
  'fluentxverse-student-solid-prototype/student',
  'fluentxverse-tutor-solid-prototype/tutor',
  'fluentxverse-dashboard/src',
  'shared',
];

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(file) : /\.tsx?$/.test(file) ? [file] : [];
  });
}

describe('learning terminology', () => {
  test('current app copy does not use the former brand narrative', () => {
    const obsolete = /\b(?:onchain education|education (?:applications?|apps?|ecosystem|platform|projects?)|AI in education|online education|language education|ESL education)\b/i;
    const violations: string[] = [];
    for (const file of sourceRoots.flatMap(directory => sourceFiles(path.join(root, directory)))) {
      const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
      const visit = (node: ts.Node) => {
        if ((ts.isStringLiteralLike(node) || ts.isJsxText(node)) && obsolete.test(node.text)) {
          violations.push(`${path.relative(root, file)}: ${node.text.trim()}`);
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
    expect(violations).toEqual([]);
  });

  test('legacy article category values keep working with new display labels', () => {
    const article = { category: 'Education' };
    expect(learningCategoryLabel(article.category)).toBe('Learning');
    expect(article.category).toBe('Education');
    for (const category of ['Learning', 'Technology', 'All', 'Uncategorized', '']) {
      expect(learningCategoryLabel(category)).toBe(category);
    }
  });

  test('the website only uses retired topic URLs for redirects', () => {
    const site = path.join(root, 'fluentxverse-site');
    const redirects = readFileSync(path.join(site, 'public/_redirects'), 'utf8');
    for (const route of ['/onchain-learning', '/onchain-education']) {
      expect(redirects).toContain(route + ' /how-it-works 301');
      expect(redirects).toContain(route + '/ /how-it-works 301');
    }
    const files = [...sourceFiles(path.join(site, 'src')), path.join(site, 'index.html'), path.join(site, 'src/data/changelogEntries.json')];
    for (const file of files) {
      const content = readFileSync(file, 'utf8').replace(/<Route path="\/onchain-(?:learning|education)" component=\{LegacyPage\} \/>/g, '');
      expect(content).not.toMatch(/onchain|offchain|web3|blockchain|zero-knowledge|zkverify|arbitrum|mainnet|wallet|backed by proof/i);
    }
  });
});
