import {mkdir,cp,writeFile} from 'node:fs/promises';
await mkdir('dist/evidence-atlas',{recursive:true});
await cp('src','dist/evidence-atlas',{recursive:true});
await cp('shared','dist/shared',{recursive:true});
await cp('template.html','dist/evidence-atlas/index.html');
await cp('favicon.svg','dist/favicon.svg');
await cp('README.md','dist/README.md');
await writeFile('dist/index.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./evidence-atlas/index.html"><title>evidence-atlas</title><a href="./evidence-atlas/index.html">Open evidence-atlas</a></html>');
console.log('Built evidence-atlas');
