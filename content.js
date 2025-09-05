// LaTeX rendering for X/Twitter
(function() {
    'use strict';
    
    // Function to render LaTeX expressions
    function renderLatex(element) {
        const latexRegex = /\\\((.*?)\\\)/g;
        let textContent = element.textContent;
        
        if (latexRegex.test(textContent)) {
            let newHTML = textContent.replace(latexRegex, (match, latex) => {
                try {
                    const rendered = katex.renderToString(latex, {
                        displayMode: false,
                        throwOnError: false
                    });
                    return `<span class="latex-rendered">${rendered}</span>`;
                } catch (e) {
                    // If rendering fails, return original text
                    return match;
                }
            });
            
            if (newHTML !== textContent) {
                element.innerHTML = newHTML;
            }
        }
    }
    
    // Function to process all text nodes in tweets
    function processNode(node) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.includes('\\(')) {
            const parent = node.parentElement;
            if (parent && !parent.classList.contains('latex-processed')) {
                parent.classList.add('latex-processed');
                renderLatex(parent);
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            // Process child nodes
            for (let child of node.childNodes) {
                processNode(child);
            }
        }
    }
    
    // Function to find and process tweets
    function processTweets() {
        // X/Twitter tweet selectors
        const tweetSelectors = [
            '[data-testid="tweetText"]',
            '[data-testid="tweet"]',
            '.tweet-text',
            '.js-tweet-text'
        ];
        
        tweetSelectors.forEach(selector => {
            const tweets = document.querySelectorAll(selector);
            tweets.forEach(tweet => {
                if (!tweet.classList.contains('latex-processed')) {
                    processNode(tweet);
                }
            });
        });
    }
    
    // Initial processing
    function init() {
        // Wait for KaTeX to be available
        if (typeof katex === 'undefined') {
            setTimeout(init, 100);
            return;
        }
        
        processTweets();
        
        // Set up observer for dynamic content
        const observer = new MutationObserver((mutations) => {
            let shouldProcess = false;
            
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            // Check if new content contains tweets or LaTeX
                            if (node.querySelector && (
                                node.querySelector('[data-testid="tweetText"]') ||
                                node.textContent.includes('\\(')
                            )) {
                                shouldProcess = true;
                            }
                        }
                    });
                }
            });
            
            if (shouldProcess) {
                setTimeout(processTweets, 100);
            }
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();