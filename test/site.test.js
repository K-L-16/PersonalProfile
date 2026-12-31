import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const page = readFileSync('index.html', 'utf8');
const references = Array.from(page.matchAll(/(?:href|src)="([^"]+)"/g), m => m[1]);

test('all anchors have a target and IDs are unique', () => {
  const ids = Array.from(page.matchAll(/\sid="([^"]+)"/g), m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const url of references.filter(s => s.startsWith('#'))) {
    assert.ok(ids.includes(url.slice(1)), url);
  }
});

test('all local assets exist', () => {
  for (const url of references.filter(s => s.startsWith('/'))) {
    assert.ok(existsSync(url.startsWith('/src/') ? '.' + url : 'public' + url), url);
  }
});

test('each featured project links to its own repository once', () => {
  for (const name of ['PolicyLens', 'SpotFlow-High-Concurrency-Backend', 'GoChat', 'ImNotAi']) {
    assert.equal(references.filter(url => url === 'https://github.com/K-L-16/' + name).length, 1);
  }
  assert.doesNotMatch(page, /demo \/ details/i);
});

test('contact information stays masked on the page', () => {
  assert.match(page, /\[at\].*\[dot\]/);
  assert.doesNotMatch(page, /mailto:|[\w.-]+@[\w.-]+\.[a-z]{2,}|\d{3}-\d{3}-\d{4}/i);
});

test('portfolio keeps only the requested experience and projects', () => {
  assert.equal((page.match(/class="background-row"/g) || []).length, 2);
  assert.equal((page.match(/class="project-row"/g) || []).length, 4);
  assert.match(page, /University of Waterloo/);
  assert.match(page, /Agfa HealthCare/);
  assert.match(page, /AI Enablement Test Developer \(Co-op\)/);
  assert.doesNotMatch(page, /WE Accelerate|Web3|NDCG|QPS|1,300|held-out synthetic|26 injected|75 end-to-end|Lighthouse/i);
});

test('skills include the broader technical toolkit', () => {
  const skills = page.slice(page.indexOf('<section id="skills"'), page.indexOf('</section>', page.indexOf('<section id="skills"')));
  for (const label of ['Languages', 'AI &amp; retrieval', 'Backend', 'Frontend', 'Data &amp; messaging', 'DevOps &amp; tools']) assert.ok(skills.includes(label), label);
  for (const skill of ['JavaScript','HTML','CSS','Shell','React','Node.js','Express.js','GitLab','Docker Compose','Postman','JMeter','LangGraph','Milvus','Redis']) assert.ok(skills.includes('>'+skill+'<'),skill);
});

test('project rows present text and technology tags without decorative thumbnails', () => {
  const projects = page.slice(page.indexOf('<section id="projects"'), page.indexOf('</section>', page.indexOf('<section id="projects"')));
  assert.doesNotMatch(projects, /class="project-art|<img\b|<svg\b[^>]*viewBox=/i);
  assert.equal((projects.match(/class="project-body"/g) || []).length, 4);
  assert.equal((projects.match(/class="project-link"/g) || []).length, 4);
  assert.equal((projects.match(/class="tags"/g) || []).length, 4);
});

test('one top navigation and no secondary project list', () => {
  assert.match(page, /<header>[^]*?<nav id="nav"[^]*?<\/header>/);
  assert.doesNotMatch(page, /data-filter|data-groups|Side Projects|All repositories|<aside|Marathon|BiteGo|Tower Defense|Food Ordering API/i);
  assert.equal(references.filter(u => u.startsWith('https://github.com/K-L-16/')).length, 4);
});
