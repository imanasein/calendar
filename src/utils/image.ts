/** Максимальный размер стороны аватара в пикселях */
const MAX_AVATAR_SIZE = 256;

/**
 * Читает файл изображения и возвращает сжатый data URL (JPEG).
 * Изображение вписывается в квадрат MAX_AVATAR_SIZE, чтобы не раздувать
 * localStorage. Бросает ошибку, если файл не удалось прочитать/декодировать.
 */
export function fileToAvatarDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));

    reader.onload = () => {
      const image = new window.Image();

      image.onerror = () => reject(new Error("Не удалось открыть изображение"));

      image.onload = () => {
        const scale = Math.min(
          1,
          MAX_AVATAR_SIZE / Math.max(image.width, image.height),
        );
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Canvas недоступен"));
          return;
        }

        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };

      image.src = reader.result as string;
    };

    reader.readAsDataURL(file);
  });
}
