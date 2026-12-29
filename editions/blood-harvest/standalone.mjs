import { readFileSync, writeFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL('./dist/' + path, import.meta.url), 'utf8');
const html = read('index.html')
  .replace(
    /<script type="module" crossorigin src="([^"]+)"><\/script>/,
    (_, path) => '<script type="module">' + read(path).replaceAll('</script>', '<\\/script>') + '</script>',
  )
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, path) => '<style>' + read(path) + '</style>');
const licenses = readFileSync('THIRD_PARTY.txt', 'utf8');
writeFileSync('dist/Blood-Harvest.html', html + '\n<!--\n' + licenses + '\n-->');
