const SIDE = 400;

/** A photo cut to a centred square and made small enough to send. Redrawing it
 *  also leaves behind whatever the camera wrote in the file, location included.
 *  Throws if the browser can't open it as a picture. */
export async function shrinkImage(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const from = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.min(SIDE, from);
  canvas
    .getContext("2d")!
    .drawImage(
      picture,
      (picture.width - from) / 2,
      (picture.height - from) / 2,
      from,
      from,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  picture.close();
  // Browsers that can't write WebP hand back a PNG, which is accepted too.
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No picture"))),
      "image/webp",
      0.85,
    ),
  );
}
