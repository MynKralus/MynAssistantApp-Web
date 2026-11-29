import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

test("lightbox mounts title, close, share and download controls on the image canvas", () => {
  const start = app.indexOf("function ensureGeneratedImageLightbox()");
  const end = app.indexOf("function openGeneratedImageLightbox(", start);
  assert.ok(start >= 0 && end > start, "lightbox creation functions exist");
  const block = app.slice(start, end);

  assert.match(block, /canvas\.append\(image, title, close, share, download\)/);
  assert.match(block, /generated-image-lightbox__share/);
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

test("dialog hugs the image instead of reserving empty viewport-width side panels", () => {
  assert.match(css, /\.generated-image-lightbox\[open\]\s*\{[^}]*width:\s*fit-content;[^}]*max-width:\s*min\(84vw, 900px\);/s);
  const frameStart = css.indexOf(".generated-image-lightbox__frame,");
  const frameEnd = css.indexOf("}", frameStart);
  const frame = css.slice(frameStart, frameEnd);
  assert.match(frame, /width:\s*fit-content;/);
  assert.match(frame, /max-width:\s*84vw;/);
});

test("closed dialog is hidden from document flow until opened as a modal", () => {
  assert.match(css, /\.generated-image-lightbox:not\(\[open\]\)\s*\{[^}]*display:\s*none\s*!important;/s);
  assert.match(css, /\.generated-image-lightbox\[open\]\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;[^}]*display:\s*flex;/s);
  assert.match(app, /dialog\.showModal\(\)/);
});

test("image frame and stage have no black panel, border or padding", () => {
  const frameStart = css.indexOf(".generated-image-lightbox__frame,");
  const frameEnd = css.indexOf("}", frameStart);
  assert.ok(frameStart >= 0 && frameEnd > frameStart, "frame and stage CSS rule exists");
  const frame = css.slice(frameStart, frameEnd);
  assert.match(frame, /padding:\s*0 !important;/);
  assert.match(frame, /border:\s*0 !important;/);
  assert.match(frame, /background:\s*transparent !important;/);
  assert.match(frame, /box-shadow:\s*none !important;/);
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.doesNotMatch(css, /\.generated-image-lightbox__stage\s*\{[^}]*padding:\s*8px;/s);
});

test("preview image is slightly smaller and the page behind it is visibly blurred", () => {
  assert.match(css, /\.generated-image-lightbox__image\s*\{[^}]*max-width:\s*min\(74vw, 560px\);[^}]*max-height:\s*78dvh;/s);
  assert.match(css, /\.generated-image-lightbox::backdrop\s*\{[^}]*background:\s*rgba\(4,6,12,\.58\);[^}]*-webkit-backdrop-filter:\s*blur\(14px\)[^}]*backdrop-filter:\s*blur\(14px\)/s);
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.match(css, /env\(safe-area-inset-bottom/);
});

test("lightbox keeps same-page close, keyboard and focus-return behavior", () => {
  assert.match(app, /dialog\.showModal\(\)/);
  assert.match(app, /if \(event\.target === dialog\) closeGeneratedImageLightbox\(\)/);
  assert.match(app, /if \(generatedImageLightboxDialog\?\.open\)\s*\{\s*closeGeneratedImageLightbox\(\)/);
  assert.match(app, /returnFocus\.focus\(\{preventScroll:true\}\)/);
  assert.doesNotMatch(app.slice(app.indexOf("const imageMarkup = imageUrl"), app.indexOf("const textMarkup")), /target="_blank"/);
});


test("lightbox removes its black frame and places share beside download at bottom-right", () => {
  const start = app.indexOf("function ensureGeneratedImageLightbox()");
  const end = app.indexOf("function openGeneratedImageLightbox(", start);
  const block = app.slice(start, end);
  assert.match(block, /generated-image-lightbox__share/);
  assert.match(block, /shareGeneratedImage\(activeImage\?\.src/);
  assert.match(block, /canvas\.append\(image, title, close, share, download\)/);
  assert.match(css, /\.generated-image-lightbox\[open\]\s*\{[^}]*border:\s*0 !important;[^}]*background:\s*transparent !important;[^}]*box-shadow:\s*none !important;/s);
  const stageStart = css.indexOf(".generated-image-lightbox__frame,");
  const stageEnd = css.indexOf("}", stageStart);
  const stage = css.slice(stageStart, stageEnd);
  assert.match(stage, /padding:\s*0 !important;/);
  assert.match(stage, /background:\s*transparent !important;/);
  assert.match(css, /\.generated-image-lightbox__share\s*\{[^}]*right:\s*62px;[^}]*bottom:\s*12px;/s);
  assert.match(css, /\.generated-image-lightbox__download\s*\{[^}]*right:\s*12px;[^}]*bottom:\s*12px;/s);
});

test("sharing uses the native share sheet or copies the safe image URL", () => {
  const start = app.indexOf("async function shareGeneratedImage(");
  const end = app.indexOf("function openGeneratedImageLightbox(", start);
  const block = app.slice(start, end);
  assert.match(block, /navigator\.share\(\{title, text, url: imageUrl\}\)/);
  assert.match(block, /navigator\.clipboard\.writeText\(imageUrl\)/);
  assert.match(block, /error\?\.name === "AbortError"/);
  assert.match(block, /isSafeGeneratedImageUrl\(imageUrl\)/);
});
