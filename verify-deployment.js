// Deployment verification script
const fs = require('fs');

console.log('=== Deployment Verification ===');

// Check if the policies file contains the Pol.is integration
const policiesContent = fs.readFileSync('client/src/pages/policies.tsx', 'utf8');

const hasPolisIframe = policiesContent.includes('pol.is/9kspyjvpxz');
const hasNotionPolicies = policiesContent.includes('Organization Policies from Notion');
const hasDiscussionForum = policiesContent.includes('Policy Discussion Forum');
const hasCorrectExport = policiesContent.includes('export default function Policies()');

console.log('✓ Pol.is iframe present:', hasPolisIframe);
console.log('✓ Notion policies section present:', hasNotionPolicies);
console.log('✓ Discussion forum present:', hasDiscussionForum);
console.log('✓ Correct function export:', hasCorrectExport);

if (hasPolisIframe && hasNotionPolicies && hasDiscussionForum && hasCorrectExport) {
  console.log('\n✅ All components verified - deployment ready!');
  process.exit(0);
} else {
  console.log('\n❌ Missing components - deployment not ready');
  process.exit(1);
}