'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const scriptsDir = path.join(__dirname, '..', 'scripts');

// 语法错误（例如同一作用域里重复声明 const）不会在 require 到那个函数时才暴露，
// 而是整个模块加载即失败：daemon 起不来、安装包里的自检也会报错。
// 这里一次性把所有脚本编译一遍，避免只有打包后的 verify-win.cmd 才发现的迟到问题。
test('every script under scripts/ compiles', () => {
  const files = fs.readdirSync(scriptsDir).filter((name) => name.endsWith('.js'));
  assert.ok(files.length > 0, 'scripts/ 下没有找到任何 .js 文件');

  const failures = [];
  for (const name of files) {
    const source = fs.readFileSync(path.join(scriptsDir, name), 'utf8');
    try {
      new vm.Script(source, { filename: name });
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
    }
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});
