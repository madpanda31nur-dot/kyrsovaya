/**
 * utils/marketPriceCalculator.js
 * Калькулятор стоимости модификаций и тюнинга
 */

const MODIFICATION_PRICES = {
  'кастомные диски': 500000,
  'кастомная музыка': 300000,
  'премиальная музыка': 300000,
  'обвес': 450000,
  'тюнинг': 600000,
  'спортивный выхлоп': 400000,
  'шумоизоляция': 250000,
  'премиальная комплектация': 1500000,
  'кожаный салон': 350000,
  'панорама': 500000,
  'камеры 360': 200000,
  'мультимедиа': 150000,
  'LED оптика': 350000,
  'stage tuning': 1000000
};

const TUNING_KEYWORDS = ['stage tuning', 'тюнинг', 'обвес', 'спортивный выхлоп'];

/**
 * Рассчитать стоимость всех модификаций
 * @param {string[]} modifications - массив модификаций
 * @returns {Object} { modificationPrice, tuningPrice, items }
 */
const calculateModificationsPrice = (modifications) => {
  if (!modifications || !Array.isArray(modifications)) {
    return { modificationPrice: 0, tuningPrice: 0, items: [] };
  }

  let modificationPrice = 0;
  let tuningPrice = 0;
  const items = [];

  modifications.forEach(mod => {
    const modLower = mod.toLowerCase().trim();
    if (MODIFICATION_PRICES[modLower]) {
      const price = MODIFICATION_PRICES[modLower];
      items.push({ name: mod, price });
      
      if (TUNING_KEYWORDS.includes(modLower)) {
        tuningPrice += price;
      } else {
        modificationPrice += price;
      }
    }
  });

  return { modificationPrice, tuningPrice, items };
};

module.exports = {
  MODIFICATION_PRICES,
  calculateModificationsPrice
};
