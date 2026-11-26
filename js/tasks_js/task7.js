document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('wordsInput');
    const parseBtn = document.getElementById('parseBtn');
    const block1 = document.querySelector('.block1');
    const block2 = document.querySelector('.block2');
    const block3 = document.querySelector('.block3');

    let items = [];

    function parse(text) {
        const parts = text.split('-').map(s => s.trim()).filter(s => s.length > 0);

        const words = [];
        const upperWords = [];
        const numbers = [];

        parts.forEach(p => {
            if (/^-?\d+(\.\d+)?$/.test(p)) {
                numbers.push(p);
            } else if (/^[A-ZА-ЯЁ]/.test(p)) {
                upperWords.push(p);
            } else if (/^[a-zа-яё]/.test(p)) {
                words.push(p);
            } else {
                words.push(p);
            }
        });

        words.sort((a, b) => a.localeCompare(b, 'ru'));
        upperWords.sort((a, b) => a.localeCompare(b, 'ru'));
        numbers.sort((a, b) => parseFloat(a) - parseFloat(b));

        const result = [];
        words.forEach((v, i) => result.push({ key: `a${i + 1}`, value: v }));
        upperWords.forEach((v, i) => result.push({ key: `b${i + 1}`, value: v }));
        numbers.forEach((v, i) => result.push({ key: `n${i + 1}`, value: v }));
        return result;
    }

    parseBtn.addEventListener('click', () => {
        const parsed = parse(input.value);

        items = parsed.map((item, idx) => ({
            key: item.key,
            value: item.value,
            color: randomColor(),
            originalIndex: idx
        }));

        block1.innerHTML = '';
        block3.innerHTML = '';

        renderBlock2();
    });

    function randomColor() {
        const h = Math.floor(Math.random() * 360);
        const s = 60 + Math.floor(Math.random() * 30);
        const l = 40 + Math.floor(Math.random() * 20);
        return `hsl(${h}, ${s}%, ${l}%)`;
    }


    function createItemElement(data, index) {
        const el = document.createElement('div');
        el.className = 'item';
        el.textContent = `${data.key} ${data.value}`;
        el.dataset.index = index;
        el.dataset.key = data.key;
        el.dataset.value = data.value;
        el.style.backgroundColor = data.color;
        el.draggable = true;
        return el;
    }



    function renderBlock2() {
        block2.innerHTML = '';
        items.forEach((data, idx) => { block2.appendChild(createItemElement(data, idx)); });
    }

    block2.addEventListener('dragstart', (e) => {
        const item = e.target.closest('.item');
        if (!item) return;

        e.dataTransfer.setData('text/plain', item.dataset.index);
        e.dataTransfer.setData('source', 'block2');
        e.dataTransfer.effectAllowed = 'move';

        item.classList.add('dragging');
    });

    block2.addEventListener('dragend', (e) => {
        const item = e.target.closest('.item');
        if (item) item.classList.remove('dragging');
    });



    block3.addEventListener('dragstart', (e) => {
        const item = e.target.closest('.item');
        if (!item) return;

        e.dataTransfer.setData('text/plain', item.dataset.index);
        e.dataTransfer.setData('source', 'block3');
        e.dataTransfer.effectAllowed = 'move';

        item.classList.add('dragging');
    });

    block3.addEventListener('dragend', (e) => {
        const item = e.target.closest('.item');
        if (item) item.classList.remove('dragging');
    });

    block3.addEventListener('dragover', (e) => {
        e.preventDefault();
        block3.classList.add('drag-over');
    });

    block3.addEventListener('dragleave', (e) => {
        if (!block3.contains(e.relatedTarget)) { block3.classList.remove('drag-over'); }
    });


    block3.addEventListener('drop', (e) => {
        e.preventDefault();
        block3.classList.remove('drag-over');

        const dragging = document.querySelector('.dragging');
        if (!dragging) return;
        if (dragging.parentElement !== block3) { block3.appendChild(dragging); }

        block3.querySelectorAll('.item').forEach(item => { item.style.backgroundColor = '#d3d3d3'; });

        const rect = block3.getBoundingClientRect();
        const itemW = dragging.offsetWidth;
        const itemH = dragging.offsetHeight;

        let leftPx = e.clientX - rect.left - itemW / 2;
        let topPx = e.clientY - rect.top - itemH / 2;

        leftPx = Math.max(0, Math.min(leftPx, rect.width - itemW));
        topPx = Math.max(0, Math.min(topPx, rect.height - itemH));

        const leftPercent = (leftPx / rect.width) * 100;
        const topPercent = (topPx / rect.height) * 100;

        dragging.style.position = 'absolute';
        dragging.style.left = leftPercent + '%';
        dragging.style.top = topPercent + '%';
    });


    block2.addEventListener('dragover', (e) => {
        e.preventDefault();
    });

    block2.addEventListener('drop', (e) => {
        e.preventDefault();

        const source = e.dataTransfer.getData('source');
        if (source !== 'block3') return;

        const dragging = document.querySelector('.dragging');
        if (!dragging) return;

        const idx = parseInt(dragging.dataset.index, 10);
        const data = items[idx];
        if (!data) return;

        dragging.style.position = '';
        dragging.style.left = '';
        dragging.style.top = '';

        dragging.style.backgroundColor = data.color;

        dragging.remove();
        insertBlock2(data, idx);
    });

    function insertBlock2(data, idx) {
        const el = document.createElement('div');
        el.className = 'item';
        el.textContent = `${data.key} ${data.value}`;
        el.dataset.index = idx;
        el.dataset.key = data.key;
        el.dataset.value = data.value;
        el.style.backgroundColor = data.color;
        el.draggable = true;

        const children = Array.from(block2.children);
        let insert = false;
        for (const child of children) {
            const childIdx = parseInt(child.dataset.index, 10);
            if (childIdx > idx) {
                block2.insertBefore(el, child);
                insert = true;
                break;
            }
        }
        if (!insert) block2.appendChild(el);
    }


    block3.addEventListener('click', (e) => {
        const item = e.target.closest('.item');
        if (!item) return;

        const idx = parseInt(item.dataset.index, 10);
        const data = items[idx];
        if (!data) return;

        const span = document.createElement('span');
        span.textContent = item.dataset.value;
        span.style.color = data.color;
        block1.appendChild(span);
    });

});