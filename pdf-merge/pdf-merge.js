// pdf-merge.js — объединяет PDF в браузере (pdf-lib)
// CDN: https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js

let files = [];

const dropZone = document.getElementById('drop');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');
const mergeBtn = document.getElementById('merge-btn');

// Load pdf-lib from CDN
const script = document.createElement('script');
script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
script.onload = () => console.log('pdf-lib loaded');
document.head.appendChild(script);

dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dropover');
    addFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', () => {
    addFiles(fileInput.files);
});

function addFiles(newFiles) {
    for (const file of newFiles) {
        if (file.type === 'application/pdf') {
            files.push(file);
        }
    }
    renderList();
}

function renderList() {
    fileList.innerHTML = '';
    files.forEach((file, i) => {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
            <span class="file-name">${file.name}</span>
            <span class="file-size">${formatSize(file.size)}</span>
        `;
        fileList.appendChild(div);
    });
    mergeBtn.disabled = files.length < 2;
}

function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

mergeBtn.addEventListener('click', async () => {
    if (files.length < 2) return;
    
    mergeBtn.disabled = true;
    mergeBtn.textContent = 'Объединяю...';
    
    try {
        const { PDFDocument } = PDFLib;
        const mergedPdf = await PDFDocument.create();
        
        for (const file of files) {
            const bytes = await file.arrayBuffer();
            const srcPdf = await PDFDocument.load(bytes);
            const pages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
            pages.forEach(page => mergedPdf.addPage(page));
        }
        
        const outputBytes = await mergedPdf.save();
        const blob = new Blob([outputBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        const fileName = prompt('Имя файла:', 'merged.pdf');
        if (fileName === null) {
            URL.revokeObjectURL(url);
            mergeBtn.textContent = 'Объединить';
            return;
        }
        const downloadName = fileName.endsWith('.pdf') ? fileName : fileName + '.pdf';
        
        const a = document.createElement('a');
        a.href = url;
        a.download = downloadName;
        a.click();
        
        URL.revokeObjectURL(url);
        mergeBtn.textContent = 'Объединить';
    } catch (err) {
        console.error('Merge failed:', err);
        alert('Ошибка: ' + err.message);
        mergeBtn.textContent = 'Объединить';
    }
});
