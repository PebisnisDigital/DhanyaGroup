/* DHANYA GROUP — public, reusable Indopay checkout links only.
   Set entries after the client confirms product, price, merchant and variants.
   Each entry is an array of options: {url, quantity, driver?}.
   quantity is a positive integer for a fixed-quantity link or 'external' only if
   the hosted checkout itself supports choosing the quantity. For cars,
   driver is 'with-driver', 'self-drive', or 'external' only when selection is supported.
   No private invoice links, credentials or payment keys. Empty = contact CS.
*/
window.DHANYA_CHECKOUT_LINKS = {
  "tour:bali-exclusive": [],
  "tour:labuan-bajo": [],
  "tour:raja-ampat": [],
  "tour:danau-toba": [],
  "tour:bromo": [],
  "tour:yogyakarta": [],
  "tour:lombok-gili": [],
  "tour:wakatobi": [],
  "tour:sumba": [],
  "car:lamborghini-huracan": [],
  "car:ferrari-488": [],
  "car:porsche-911": [],
  "car:bmw-m4": [],
  "car:mercedes-amg-g63": [],
  "car:toyota-avanza": [],
  "car:toyota-innova-reborn": [],
  "car:toyota-innova-zenix": [],
  "car:toyota-fortuner": [],
  "car:mitsubishi-pajero-sport": [],
  "car:toyota-hiace": [],
  "car:toyota-alphard": [],
  "car:toyota-vellfire": [],
  "car:mercedes-benz-s-class": [],
  "car:bmw-7-series": [],
  "hotel:hotel-resort": [],
  "hotel:private-villa": [],
  "yacht:private-yacht": [],
  "yacht:boat-charter": [],
  "yacht:phinisi": [],
  "custom:private-tour": [],
  "custom:family-holiday": [],
  "custom:honeymoon": [],
  "custom:corporate-tour": [],
  "custom:mice": [],
  "custom:custom-tour": [],
  "service:airport-transfer": [],
  "service:tour-guide": [],
  "service:accommodation": [],
  "service:private-transport": [],
  "service:yacht-island-tour": [],
  "service:culinary-romantic": [],
  "service:spa-wellness": [],
  "service:private-corporate": []
};
