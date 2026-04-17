const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const preview = document.getElementById('preview');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const formatSelect = document.getElementById('format');
const resizeBtn = document.getElementById('resizeBtn');

let currentFile = null;
let originalWidth = 0;
let originalHeight = 0;

browseBtn.onclick = () => fileInput.click();
dropZone.onclick = (e) => { if(e.target === dropZone) fileInput.click(); };

dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add('dragover'); };
dropZone.ondragleave = () => dropZone.classList.remove('dragover');
dropZone.ondrop = (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  if(e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
};

fileInput.onchange = (e) => { if(e.target.files.length) handleFile(e.target.files[0]); };

function handleFile(file){
  if(!file.type.startsWith('image/')) return alert('Please select an image');
  currentFile = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    preview.src = e.target.result;
    preview.style.display = 'block';
    const img = new Image();
    img.onload = () => {
      originalWidth = img.width;
      originalHeight = img.height;
      widthInput.placeholder = originalWidth;
      heightInput.placeholder = originalHeight;
      widthInput.value = originalWidth;
      heightInput.value = originalHeight;
      resizeBtn.disabled = false;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

widthInput.oninput = () => {
  if(heightInput.value && originalWidth) {
    const ratio = originalHeight / originalWidth;
    heightInput.value = Math.round(widthInput.value * ratio);
  }
};

heightInput.oninput = () => {
  if(widthInput.value && originalHeight) {
    const ratio = originalWidth / originalHeight;
    widthInput.value = Math.round(heightInput.value * ratio);
  }
};

resizeBtn.onclick = () => {
  if(!currentFile) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();

  img.onload = () => {
    canvas.width = parseInt(widthInput.value) || originalWidth;
    canvas.height = parseInt(heightInput.value) || originalHeight;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resized.${formatSelect.value.split('/')[1]}`;
      a.click();
      URL.revokeObjectURL(url);
    }, formatSelect.value, 0.92);
  };
  img.src = preview.src;
};