const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk(path.join(__dirname, 'src'));

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Name changes
  content = content.replace(/پنل مدیریت VPN/g, 'NetWay Panel');
  content = content.replace(/پروکسی پنل/g, 'NetWay Panel');
  
  // Theme changes (Neon Blue and Black)
  content = content.replace(/bg-slate-950/g, 'bg-black');
  content = content.replace(/bg-slate-900/g, 'bg-neutral-950');
  content = content.replace(/bg-slate-800/g, 'bg-neutral-900');
  content = content.replace(/border-slate-800/g, 'border-neutral-900');
  content = content.replace(/text-slate-800/g, 'text-neutral-900');
  content = content.replace(/text-slate-500/g, 'text-neutral-500');
  content = content.replace(/text-slate-400/g, 'text-neutral-400');
  content = content.replace(/text-slate-300/g, 'text-neutral-300');
  content = content.replace(/text-slate-200/g, 'text-neutral-200');
  content = content.replace(/border-slate-700/g, 'border-neutral-800');
  content = content.replace(/bg-slate-700/g, 'bg-neutral-800');
  content = content.replace(/text-slate-700/g, 'text-neutral-800');
  
  // Replace indigo with cyan
  content = content.replace(/indigo-600/g, 'cyan-600');
  content = content.replace(/indigo-500/g, 'cyan-500');
  content = content.replace(/indigo-400/g, 'cyan-400');
  
  fs.writeFileSync(file, content, 'utf8');
});

console.log('Theme and Name updated successfully!');
