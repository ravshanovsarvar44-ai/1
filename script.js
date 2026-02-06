const upload = document.getElementById("upload");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const brightnessSlider = document.getElementById("brightness");
const contrastSlider = document.getElementById("contrast");
const blurSlider = document.getElementById("blur");
const textInput = document.getElementById("textInput");

const rotateBtn = document.getElementById("rotateBtn");
const cropBtn = document.getElementById("cropBtn");
const colorToggle = document.getElementById("colorToggle");
const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("download");

let img = new Image();
let originalImgSrc = null;
let angle = 0;
let cropping = false;
let cropStart = {};
let cropEnd = {};
let isGray = false;


upload.addEventListener("change", () => {
  const file = upload.files[0];
  if (!file) return;
  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    originalImgSrc = img.src; 
    draw();
  }
  img.src = URL.createObjectURL(file);
});


function draw() {
  ctx.save();
  ctx.clearRect(0,0,canvas.width, canvas.height);

  ctx.filter = `brightness(${brightnessSlider.value}%) contrast(${contrastSlider.value}%) blur(${blurSlider.value}px)`;
  if(isGray) ctx.filter += " grayscale(100%)";


  ctx.translate(canvas.width/2, canvas.height/2);
  ctx.rotate(angle * Math.PI/180);


  const aspectRatio = img.width / img.height;
  let drawWidth = canvas.width;
  let drawHeight = canvas.height;

  if(drawWidth / drawHeight > aspectRatio) {
      drawWidth = drawHeight * aspectRatio;
  } else {
      drawHeight = drawWidth / aspectRatio;
  }

  ctx.drawImage(img, -drawWidth/2, -drawHeight/2, drawWidth, drawHeight);

  ctx.rotate(-angle * Math.PI/180);
  ctx.translate(-canvas.width/2, -canvas.height/2);


  const text = textInput.value;
  if(text){
    ctx.font = "30px Arial";
    ctx.fillStyle = "red";
    ctx.fillText(text, 10, 50);
  }

  ctx.restore();
}


[brightnessSlider, contrastSlider, blurSlider, textInput].forEach(el => el.addEventListener("input", draw));


rotateBtn.addEventListener("click", () => {
  angle += 90;
  draw();
});

colorToggle.addEventListener("click", () => {
  isGray = !isGray;
  draw();
});


cropBtn.addEventListener("click", () => {
  cropping = !cropping;
  cropBtn.textContent = cropping ? "Crop ON" : "✂️ Crop";
});


canvas.addEventListener("mousedown", (e) => {
  if(!cropping) return;
  const rect = canvas.getBoundingClientRect();
  cropStart = {x: e.clientX - rect.left, y: e.clientY - rect.top};
});

canvas.addEventListener("mouseup", (e) => {
  if(!cropping) return;
  const rect = canvas.getBoundingClientRect();
  cropEnd = {x: e.clientX - rect.left, y: e.clientY - rect.top};

  const x = Math.min(cropStart.x, cropEnd.x);
  const y = Math.min(cropStart.y, cropEnd.y);
  const w = Math.abs(cropStart.x - cropEnd.x);
  const h = Math.abs(cropStart.y - cropEnd.y);

  const imageData = ctx.getImageData(x, y, w, h);
  canvas.width = w;
  canvas.height = h;
  ctx.putImageData(imageData, 0, 0);

  cropping = false;
  cropBtn.textContent = "✂️ Crop";
});


resetBtn.addEventListener("click", () => {
  if(!originalImgSrc) return;
  img.src = originalImgSrc;
  angle = 0;
  brightnessSlider.value = 100;
  contrastSlider.value = 100;
  blurSlider.value = 0;
  textInput.value = "";
  isGray = false;
  draw();
});


downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "edited-image.png";
  link.href = canvas.toDataURL();
  link.click();
});



