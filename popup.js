document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btn-history').addEventListener('click', (e) => {
        e.preventDefault();
        chrome.runtime.openOptionsPage();
    });
});
