import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

test("lightbox mounts title, close and download controls on the image canvas", () => {
  const start = app.indexOf("function ensureGeneratedImageLightbox()");
  const end = app.indexOf("function openGeneratedImageLightbox(", start);
  assert.ok(start >= 0 && end > start, "lightbox creation functions exist");
  const block = app.slice(start, end);

  assert.match(block, /canvas\.append\(image, title, close, download\)/);
  assert.match(block, /generated-image-lightbox__title/);
  assert.match(block, /generated-image-lightbox__close/);
  assert.match(block, /generated-image-lightbox__download/);
  assert.doesNotMatch(block, /generated-image-lightbox__header|generated-image-lightbox__controls/);
});

test("title, close and download controls are pinned to the requested image corners", () => {
  assert.match(css, /\.generated-image-lightbox__title\s*\{[^}]*top:\s*12px;[^}]*left:\s*12px;/s);
  assert.match(css, /\.generated-image-lightbox__close\s*\{[^}]*top:\s*12px;[^}]*right:\s*12px;/s);
  assert.match(css, /\.generated-image-lightbox__download\s*\{[^}]*right:\s*12px;[^}]*bottom:\s*12px;/s);
  assert.match(css, /\.generated-image-lightbox__canvas\s*\{[^}]*position:\s*relative;/s);
});

test("lightbox keeps same-page close, keyboard and focus-return behavior", () => {
  assert.match(app, /dialog\.showModal\(\)/);
  assert.match(app, /if \(event\.target === dialog\) closeGeneratedImageLightbox\(\)/);
  assert.match(app, /if \(generatedImageLightboxDialog\?\.open\)\s*\{\s*closeGeneratedImageLightbox\(\)/);
  assert.match(app, /returnFocus\.focus\(\{preventScroll:true\}\)/);
  assert.doesNotMatch(app.slice(app.indexOf("const imageMarkup = imageUrl"), app.indexOf("const textMarkup")), /target="_blank"/);
});
