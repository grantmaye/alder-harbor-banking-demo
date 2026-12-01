const { copyFileSync, mkdirSync } = require('node:fs');
const { dirname, join } = require('node:path');
const files = ['index.html', 'app.js', 'domain.js', 'bank.js', 'desk.js', 'styles.css', 'assets/harbor.webp'];
for (const file of files) {
  const target = join(__dirname, 'dist', file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(__dirname, file), target);
}
console.log('Prepared static demo assets in dist/.');
