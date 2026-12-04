export const SLIDE_W = 1080;
export const SLIDE_H = 1350;

// Безопасные поля
export const SAFE_X = 80;
export const SAFE_TOP = 80;
export const SAFE_BOTTOM = 150; // нижняя полоса под интерфейс Instagram
export const TEXT_BOTTOM = SLIDE_H - SAFE_BOTTOM;

// Зона текста для каждого типа слайда, размеры шрифта — базовые (px)
export const LAYOUTS = {
  cover: { top: 500, bottom: TEXT_BOTTOM, align: 'end', min: 40, max: 150 },
  thesis: { top: 560, bottom: TEXT_BOTTOM, align: 'end', min: 30, max: 74 },
  finale: { top: 180, bottom: TEXT_BOTTOM, align: 'center', min: 36, max: 100 },
};

// Полоса с номером и ником вверху
export const META_ZONE = { top: 50, bottom: 150 };

export const SLIDE_TYPES = {
  cover: 'Обложка',
  thesis: 'Тезис',
  finale: 'Финал',
};

export const TEXT_COLORS = { white: '#ffffff', black: '#111111' };

// Средняя яркость (0..1), выше которой фото считается светлым
export const LIGHT_THRESHOLD = 0.58;
