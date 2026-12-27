// Copyright 2026 steam-api-web contributors.
// SPDX-License-Identifier: Apache-2.0
// Licensed under the Apache License, Version 2.0.
// See LICENSE or https://www.apache.org/licenses/LICENSE-2.0 for details.

const languageButton = document.querySelector('#language');
const languages = document.querySelector('#languages');
const menuButton = document.querySelector('#menu');
const navigation = document.querySelector('nav');
const search = document.querySelector('.search input');
const groups = document.querySelectorAll('.interfaces details');
const samples = document.querySelectorAll('.samples button');
const copyCode = document.querySelector('.editor [data-copy]');
const toast = document.querySelector('.toast');
let chinese = false;

function filterInterfaces() {
  const query = search.value.toLowerCase().trim().replace(/[\s_]/g, '');
  let matches = 0;
  for (const group of groups) {
    const title = group.querySelector('summary span').textContent.toLowerCase().replaceAll(' ', '');
    let count = 0;
    for (const link of group.querySelectorAll('a')) {
      const name = link.textContent.toLowerCase().replaceAll('_', '');
      link.hidden = !title.includes(query) && !name.includes(query);
      if (!link.hidden) count++;
    }
    matches += count;
    group.hidden = !count;
    group.querySelector('small').textContent = count;
    group.open = Boolean(query && count);
  }
  document.querySelector('.interfaces [role=status]').hidden = matches > 0;
}
search.addEventListener('input', filterInterfaces);

function setCopyLabel(button) {
  const labels = {
    install: chinese ? '复制安装命令' : 'Copy install command',
    dependencies: chinese ? '复制依赖命令' : 'Copy dependency commands',
    sample: chinese ? '复制 Rust 代码' : 'Copy Rust code'
  };
  const label = labels[button.dataset.copy] || labels.sample;
  button.title = label;
  button.setAttribute('aria-label', label);
}

const translations = Array.from(document.querySelectorAll('[data-zh]'), el => [el, el.textContent]);
const description = document.querySelector('meta[name="description"]');
const englishDescription = description.content;
const englishTitle = document.title;

function setLanguage(lang) {
  chinese = lang === 'zh-CN';
  document.documentElement.lang = lang;
  document.title = chinese ? 'steam-api-web — Steam Web API Rust 客户端' : englishTitle;
  description.content = chinese ? '面向 Rust 游戏后端的异步 Steam Web API 客户端。浏览 33 个接口，无需 API 密钥即可运行公开查询。' : englishDescription;
  for (const [element, english] of translations) {
    element.textContent = chinese ? element.dataset.zh : english;
  }
  for (const link of document.querySelectorAll('[data-guide]')) {
    link.href = link.href.replace(/(_ZH)?\.md$/, chinese ? '_ZH.md' : '.md');
  }
  for (const button of languages.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', button.lang === lang);
  }
  languageButton.setAttribute('aria-label', chinese ? '切换语言，当前为中文' : 'Change language, English selected');
  menuButton.setAttribute('aria-label', chinese ? '导航菜单' : 'Navigation menu');
  document.querySelectorAll('[data-copy]').forEach(setCopyLabel);
  search.placeholder = chinese ? '搜索接口或 Rust 入口' : 'Search interfaces or accessors';
  search.setAttribute('aria-label', search.placeholder);
  if (search.value) filterInterfaces();
}

let language = 'en';
try {
  if (localStorage.getItem('steam-api-web.lang') === 'zh-CN') language = 'zh-CN';
} catch { /* Storage can be unavailable for a local file. */ }
setLanguage(language);

function setMenu(button, open) {
  button.setAttribute('aria-expanded', open);
  if (button === menuButton) {
    navigation.classList.toggle('open', open);
    if (open) navigation.querySelector('a').focus();
  } else {
    languages.hidden = !open;
  }
}

document.addEventListener('click', event => {
  for (const button of [languageButton, menuButton]) {
    const toggled = button.contains(event.target) && button.getAttribute('aria-expanded') === 'false';
    setMenu(button, toggled);
  }
  const option = event.target.closest('#languages button');
  if (option) {
    setLanguage(option.lang);
    try { localStorage.setItem('steam-api-web.lang', option.lang); } catch { /* Session only. */ }
    languageButton.focus();
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const button of [languageButton, menuButton]) {
    if (button.getAttribute('aria-expanded') === 'true') {
      setMenu(button, false);
      button.focus();
    }
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.language')) setMenu(languageButton, false);
  if (!event.target.closest('nav, #menu')) setMenu(menuButton, false);
});

const sections = Array.from(navigation.querySelectorAll('a[href^="#"]'), link => [link, document.querySelector(link.hash)]);
function markSection() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const target = sections.find(([link]) => link.hash === location.hash);
  const active = bottom
    ? (target && target[1].getBoundingClientRect().top >= 60 ? target : sections.at(-1))
    : sections.findLast(([, section]) => section.getBoundingClientRect().top <= 110);
  const current = navigation.querySelector('[aria-current]');
  if (!active || current === active[0]) return;
  current?.removeAttribute('aria-current');
  active[0].setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', markSection, {passive: true});
window.addEventListener('resize', markSection);
window.addEventListener('hashchange', markSection);
markSection();

for (const button of samples) {
  button.addEventListener('click', () => {
    for (const sample of samples) {
      sample.setAttribute('aria-pressed', sample === button);
      document.getElementById(sample.getAttribute('aria-controls')).hidden = sample !== button;
    }
    copyCode.dataset.copy = button.getAttribute('aria-controls');
  });
}

let toastTimeout;
for (const button of document.querySelectorAll('[data-copy]')) {
  const icon = button.querySelector('svg');
  let iconTimeout;
  button.addEventListener('click', async () => {
    const source = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent);
      toast.textContent = chinese ? '已复制到剪贴板' : 'Copied to clipboard';
      icon.classList.add('done');
      icon.querySelector('use').setAttribute('href', '#check');
      clearTimeout(iconTimeout);
      iconTimeout = setTimeout(() => {
        icon.classList.remove('done');
        icon.querySelector('use').setAttribute('href', '#copy');
      }, 1800);
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(source);
      toast.textContent = chinese ? '内容已选中，请手动复制' : 'Text selected. Copy it manually.';
    }
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { toast.textContent = ''; }, 2100);
  });
}
