const baseURL = "/src/games/flappy-bird/images";
const imageData = {};

function loadImage(imageName) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        if (imageData[imageName]) {
            image.src = imageData[imageName];
        } else {
            image.src = `${baseURL}/${imageName}`;
        }
    });
}

export { loadImage, imageData, baseURL };