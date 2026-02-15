import { Scene } from './Scene.js';

// Khởi tạo Scene khi DOM đã load
document.addEventListener('DOMContentLoaded', () => {
    // Hide warning if JS runs successfully
    const warning = document.getElementById('cors-warning');
    if (warning) warning.style.display = 'none';

    // Basic browser support check or init logic if needed
    new Scene();
});
