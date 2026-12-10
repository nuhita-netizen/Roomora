const fs = require('fs');
let html = fs.readFileSync('stitch_output.html', 'utf8');

// Extract body content
let bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
if (!bodyMatch) {
    console.log("No body found");
    process.exit(1);
}
let body = bodyMatch[1];

// Convert class to className
body = body.replace(/class=/g, 'className=');

// Fix stroke-width to strokeWidth, etc if any, though it's mainly fontawesome and tailwind
body = body.replace(/stroke-width=/g, 'strokeWidth=');
body = body.replace(/stroke-linecap=/g, 'strokeLinecap=');
body = body.replace(/stroke-linejoin=/g, 'strokeLinejoin=');
body = body.replace(/viewbox=/gi, 'viewBox=');

// Convert inline event handlers
body = body.replace(/onclick="toggleTheme\(\)"/g, 'onClick={toggleTheme}');
body = body.replace(/onclick="setMode\('buy'\)"/g, 'onClick={() => setMode(\'buy\')}');
body = body.replace(/onclick="setMode\('rent'\)"/g, 'onClick={() => setMode(\'rent\')}');

// Remove the inline script tag from body
body = body.replace(/<script>[\s\S]*?<\/script>/gi, '');

// Comments
body = body.replace(/<!--/g, '{/*');
body = body.replace(/-->/g, '*/}');

// Ensure self-closing tags are closed
body = body.replace(/<img([^>]+[^\/])>/g, '<img$1 />');
body = body.replace(/<input([^>]+[^\/])>/g, '<input$1 />');
body = body.replace(/<hr([^>]+[^\/])>/g, '<hr$1 />');
body = body.replace(/<br([^>]+[^\/])>/g, '<br$1 />');

// Now, construct the React component
let reactCode = `import React, { useState, useEffect } from 'react';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [mode, setMode] = useState('buy');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'dark') {
      setTheme('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      setTheme('dark');
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden font-sans select-none flex items-center justify-center p-3 sm:p-6 lg:p-8 bg-slate-900 transition-colors duration-300">
      ${body}
    </div>
  );
}
`;

fs.writeFileSync('src/App.tsx', reactCode);
console.log('App.tsx updated');

// Now extract the custom css from head and append to src/index.css
let styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
if (styleMatch) {
    let css = styleMatch[1];
    fs.appendFileSync('src/index.css', '\n' + css);
    console.log('index.css updated');
}
