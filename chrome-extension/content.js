// Extreme Animated Money Heist Theme Content Script

// Keep track of containers we've already themed to prevent infinite loops
const themedContainers = new Set();
const themedButtons = new Set();

function createFallingMoney(container) {
    // Inject multiple falling money / gold elements
    for (let i = 0; i < 15; i++) {
        const money = document.createElement('div');
        money.classList.add(Math.random() > 0.5 ? 'mh-falling-money' : 'mh-falling-gold');
        
        // Randomize position and animation properties
        money.style.left = Math.random() * 95 + '%';
        money.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
        money.style.animationDelay = (Math.random() * 2) + 's';
        
        container.appendChild(money);
    }
}

function applyExtremeMoneyHeistTheme() {
    const buttons = document.querySelectorAll('button');
    
    buttons.forEach(button => {
        if (button.innerText && button.innerText.toLowerCase().includes('check my progress')) {
            
            if (!themedButtons.has(button)) {
                themedButtons.add(button);
                button.classList.add('mh-check-button');
                
                // Add Dali Mask icon to the button!
                const maskIcon = document.createElement('img');
                maskIcon.src = chrome.runtime.getURL('images/mask.png');
                maskIcon.classList.add('mh-mask-icon');
                maskIcon.alt = 'Dali Mask';
                
                // Prepend mask to button text
                button.insertBefore(maskIcon, button.firstChild);
                
                // Find and style the container
                let container = button.closest('div.ql-checkpoint-item') || 
                                button.closest('li') ||
                                button.parentElement.parentElement;
                
                if (container && !themedContainers.has(container)) {
                    themedContainers.add(container);
                    container.classList.add('mh-theme-container');
                    
                    // Add Strobe Overlay
                    const strobe = document.createElement('div');
                    strobe.classList.add('mh-strobe-overlay');
                    container.appendChild(strobe);
                    
                    // Add Falling Money Animation
                    createFallingMoney(container);
                    
                    // Style the scores
                    const scores = container.querySelectorAll('span, div');
                    scores.forEach(score => {
                        if (score.innerText && score.innerText.includes('/')) {
                            score.classList.add('mh-score-text');
                            const match = score.innerText.match(/(\d+)\s*\/\s*(\d+)/);
                            if (match && match[1] === match[2] && match[1] !== '0') {
                                container.classList.add('mh-checkpoint-completed');
                            }
                        }
                    });
                }
            }
        }
    });
}

// Initial Run
applyExtremeMoneyHeistTheme();

// Use MutationObserver for dynamic page elements
const observer = new MutationObserver((mutations) => {
    let shouldApply = false;
    for (let mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
            shouldApply = true;
            break;
        }
    }
    if (shouldApply) {
        applyExtremeMoneyHeistTheme();
    }
});

observer.observe(document.body, { childList: true, subtree: true });

console.log("EXTREME Money Heist Theme Activated! Bella Ciao! 🎭💰");
