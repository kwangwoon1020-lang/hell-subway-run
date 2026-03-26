const IMG = {};

function loadImages(cb){
  const keys = Object.keys(IMG_SRCS);
  let loaded = 0;
  keys.forEach((key)=>{
    const img = new Image();
    img.onload = img.onerror = () => {
      loaded++;
      if (loaded === keys.length) cb();
    };
    img.src = IMG_SRCS[key];
    IMG[key] = img;
  });
}
