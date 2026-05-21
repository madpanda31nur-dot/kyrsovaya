const fs = require('fs');
const css = fs.readFileSync('src/style.css', 'utf8');
let depth = 0;
let lines = css.split('\n');
let unclosedLines = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  for (let j = 0; j < line.length; j++) {
    if (line[j] === '{') {
      unclosedLines.push(i + 1);
      depth++;
    } else if (line[j] === '}') {
      unclosedLines.pop();
      depth--;
    }
  }
}

if (depth !== 0) {
  console.log(`Unmatched '{' at line(s): ${unclosedLines.join(', ')}`);
} else {
  console.log("All braces matched!");
}


