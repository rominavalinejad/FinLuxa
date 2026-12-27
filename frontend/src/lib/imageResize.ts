const MAX_FILE_BYTES = 5 * 1024 * 1024;

/**
 * Turns a chosen photo into a small square JPEG data URL (centre crop), so it can be stored and shown
 * everywhere (Settings, Header) without keeping a huge file around.
 */
export async function fileToAvatar(file: File, size = 256): Promise<string> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error("Choose a PNG, JPG or WebP image.");
  if (file.size > MAX_FILE_BYTES) throw new Error("That image is larger than 5 MB.");

  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Could not read that image."));
      element.src = url;
    });

    const side = Math.min(image.width, image.height);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not process that image.");
    context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
