document.addEventListener('DOMContentLoaded', () => {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const imagePreview = document.getElementById('imagePreview');
    const uploadContent = document.querySelector('.upload-content');
    const controlsArea = document.getElementById('controlsArea');
    const formatBtns = document.querySelectorAll('.format-btn');
    const qualityGroup = document.getElementById('qualityGroup');
    const qualitySlider = document.getElementById('qualitySlider');
    const qualityValue = document.getElementById('qualityValue');
    const convertBtn = document.getElementById('convertBtn');
    const reuploadBtn = document.getElementById('reuploadBtn');

    let currentFile = null;
    let selectedFormat = 'image/jpeg';
    let selectedQuality = 0.9;

    // Upload Click
    uploadArea.addEventListener('click', (e) => {
        if(e.target === reuploadBtn || reuploadBtn.contains(e.target)) return;
        if(!currentFile) fileInput.click();
    });

    reuploadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });

    // Drag & Drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        if(!currentFile) {
            uploadArea.classList.add('dragover');
        }
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file.');
            return;
        }

        currentFile = file;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            imagePreview.hidden = false;
            uploadContent.style.opacity = '0';
            reuploadBtn.hidden = false;
            uploadArea.style.borderColor = 'transparent';
            controlsArea.classList.remove('disabled');
        };
        reader.readAsDataURL(file);
    }

    // Format Selection
    formatBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            formatBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedFormat = btn.dataset.format;

            if (selectedFormat === 'image/jpeg' || selectedFormat === 'image/webp') {
                qualityGroup.classList.add('visible');
            } else {
                qualityGroup.classList.remove('visible');
            }
        });
    });

    // Initial Quality Check
    qualityGroup.classList.add('visible');

    // Quality Slider
    qualitySlider.addEventListener('input', (e) => {
        selectedQuality = parseFloat(e.target.value);
        qualityValue.textContent = `${Math.round(selectedQuality * 100)}%`;
    });

    // Convert & Download
    convertBtn.addEventListener('click', () => {
        if (!currentFile) return;

        // Visual feedback
        const originalText = convertBtn.innerHTML;
        convertBtn.innerHTML = `<span>Converting...</span>`;
        convertBtn.style.pointerEvents = 'none';

        setTimeout(() => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                
                // Fill white background for formats that don't support transparency (JPEG)
                if (selectedFormat === 'image/jpeg') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                
                ctx.drawImage(img, 0, 0);

                // Convert
                const dataUrl = canvas.toDataURL(selectedFormat, selectedQuality);

                // Download
                const a = document.createElement('a');
                a.href = dataUrl;
                
                // Generate filename
                const originalName = currentFile.name.substring(0, currentFile.name.lastIndexOf('.')) || currentFile.name;
                const ext = selectedFormat.split('/')[1];
                a.download = `${originalName}_converted.${ext}`;
                
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);

                // Reset Button
                convertBtn.innerHTML = originalText;
                convertBtn.style.pointerEvents = 'auto';
            };
            img.src = imagePreview.src;
        }, 300);
    });
});
