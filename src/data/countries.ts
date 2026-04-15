export interface Country {
  name: string;
  capital: string;
  continent: string;
  coordinates: [number, number]; // [longitude, latitude]
  id: string; // ISO code or similar for map highlighting
}

export const countries: Country[] = [
  { id: "ARG", name: "Argentina", capital: "Buenos Aires", continent: "América del Sur", coordinates: [-58.38, -34.60] },
  { id: "BRA", name: "Brasil", capital: "Brasilia", continent: "América del Sur", coordinates: [-47.88, -15.79] },
  { id: "CHL", name: "Chile", capital: "Santiago", continent: "América del Sur", coordinates: [-70.66, -33.44] },
  { id: "COL", name: "Colombia", capital: "Bogotá", continent: "América del Sur", coordinates: [-74.07, 4.60] },
  { id: "MEX", name: "México", capital: "Ciudad de México", continent: "América del Norte", coordinates: [-99.13, 19.43] },
  { id: "ESP", name: "España", capital: "Madrid", continent: "Europa", coordinates: [-3.70, 40.41] },
  { id: "FRA", name: "Francia", capital: "París", continent: "Europa", coordinates: [2.35, 48.85] },
  { id: "ITA", name: "Italia", capital: "Roma", continent: "Europa", coordinates: [12.49, 41.89] },
  { id: "DEU", name: "Alemania", capital: "Berlín", continent: "Europa", coordinates: [13.40, 52.52] },
  { id: "GBR", name: "Reino Unido", capital: "Londres", continent: "Europa", coordinates: [-0.12, 51.50] },
  { id: "JPN", name: "Japón", capital: "Tokio", continent: "Asia", coordinates: [139.69, 35.68] },
  { id: "CHN", name: "China", capital: "Pekín", continent: "Asia", coordinates: [116.40, 39.90] },
  { id: "IND", name: "India", capital: "Nueva Delhi", continent: "Asia", coordinates: [77.20, 28.61] },
  { id: "AUS", name: "Australia", capital: "Camberra", continent: "Oceanía", coordinates: [149.13, -35.28] },
  { id: "EGY", name: "Egipto", capital: "El Cairo", continent: "África", coordinates: [31.23, 30.04] },
  { id: "ZAF", name: "Sudáfrica", capital: "Pretoria", continent: "África", coordinates: [28.18, -25.74] },
  { id: "CAN", name: "Canadá", capital: "Ottawa", continent: "América del Norte", coordinates: [-75.69, 45.42] },
  { id: "USA", name: "Estados Unidos", capital: "Washington D.C.", continent: "América del Norte", coordinates: [-77.03, 38.90] },
  { id: "RUS", name: "Rusia", capital: "Moscú", continent: "Europa/Asia", coordinates: [37.61, 55.75] },
  { id: "PER", name: "Perú", capital: "Lima", continent: "América del Sur", coordinates: [-77.04, -12.04] },
  { id: "PRT", name: "Portugal", capital: "Lisboa", continent: "Europa", coordinates: [-9.13, 38.72] },
  { id: "GRC", name: "Grecia", capital: "Atenas", continent: "Europa", coordinates: [23.72, 37.98] },
  { id: "TUR", name: "Turquía", capital: "Ankara", continent: "Asia/Europa", coordinates: [32.85, 39.93] },
  { id: "KOR", name: "Corea del Sur", capital: "Seúl", continent: "Asia", coordinates: [126.97, 37.56] },
  { id: "THA", name: "Tailandia", capital: "Bangkok", continent: "Asia", coordinates: [100.50, 13.75] },
  { id: "VNM", name: "Vietnam", capital: "Hanói", continent: "Asia", coordinates: [105.83, 21.02] },
  { id: "IDN", name: "Indonesia", capital: "Yakarta", continent: "Asia", coordinates: [106.84, -6.20] },
  { id: "MAR", name: "Marruecos", capital: "Rabat", continent: "África", coordinates: [-6.84, 34.02] },
  { id: "KEN", name: "Kenia", capital: "Nairobi", continent: "África", coordinates: [36.82, -1.29] },
  { id: "NGA", name: "Nigeria", capital: "Abuya", continent: "África", coordinates: [7.49, 9.05] }
];
