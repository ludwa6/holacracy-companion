// Debug script to identify policies page rendering issues
console.log("=== Policies Page Debug Script ===");

// Check if page loads completely
setTimeout(() => {
  const content = document.body.innerText;
  console.log("Page content length:", content.length);
  
  // Check if specific content is present
  const hasForumSection = content.includes("Policy Discussion Forum");
  const hasCommentArea = content.includes("Share Thought");
  const hasPolisSection = content.includes("pol.is");
  
  console.log("Forum section present:", hasForumSection);
  console.log("Comment area present:", hasCommentArea);
  console.log("Polis section present:", hasPolisSection);
  
  // Check for JavaScript errors
  const errors = window.errors || [];
  console.log("JavaScript errors:", errors);
  
  // Check React rendering status
  const reactElements = document.querySelectorAll('[data-reactroot]');
  console.log("React elements found:", reactElements.length);
  
  // Look for incomplete elements
  const incompleteElements = document.querySelectorAll('*:empty');
  console.log("Empty elements:", incompleteElements.length);
  
  // Check for cutoff indicators
  const lastElement = document.body.lastElementChild;
  console.log("Last element tag:", lastElement?.tagName);
  console.log("Last element content:", lastElement?.innerText?.slice(-100));
  
}, 3000);

// Capture errors
window.onerror = function(msg, url, line, col, error) {
  if (!window.errors) window.errors = [];
  window.errors.push({msg, url, line, col, error: error?.toString()});
  console.error("Captured error:", {msg, url, line, col});
};