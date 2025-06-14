// Debug script to identify JSX structure issues in policies.tsx
const fs = require('fs');

const content = fs.readFileSync('client/src/pages/policies.tsx', 'utf8');
const lines = content.split('\n');

console.log('=== JSX STRUCTURE ANALYSIS ===');

// Find return statements
lines.forEach((line, index) => {
  if (line.includes('return (')) {
    console.log(`Return statement at line ${index + 1}: ${line.trim()}`);
  }
  if (line.includes('  );') && !line.includes('//')) {
    console.log(`Component end at line ${index + 1}: ${line.trim()}`);
  }
});

// Find Policy Discussion Forum location
lines.forEach((line, index) => {
  if (line.includes('Policy Discussion Forum')) {
    console.log(`Policy Discussion Forum found at line ${index + 1}: ${line.trim()}`);
  }
});

// Check for bracket matching around the problematic area
let openBrackets = 0;
let startAnalysis = false;

lines.forEach((line, index) => {
  if (line.includes('return (')) {
    startAnalysis = true;
    openBrackets = 1;
    console.log(`\n=== BRACKET ANALYSIS FROM LINE ${index + 1} ===`);
  }
  
  if (startAnalysis) {
    const openCount = (line.match(/\(/g) || []).length;
    const closeCount = (line.match(/\)/g) || []).length;
    openBrackets += openCount - closeCount;
    
    if (index >= 380 && index <= 420) {
      console.log(`Line ${index + 1}: brackets=${openBrackets}, content: ${line.trim()}`);
    }
    
    if (openBrackets === 0 && startAnalysis) {
      console.log(`Component JSX ends at line ${index + 1}: ${line.trim()}`);
      startAnalysis = false;
    }
  }
});