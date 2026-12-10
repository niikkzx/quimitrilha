// Pure scientific models. All units and assumptions are displayed in the UI.
export const R = 0.08205736608096; // L atm mol^-1 K^-1
export const KW = 1e-14; // approximate, at 25 °C
const positive = (v, name) => {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} deve ser positivo.`);
};
export function dilution(c1, v1, v2) {
  [c1, v1, v2].forEach((v, i) => positive(v, ['Concentração', 'Volume inicial', 'Volume final'][i]));
  if (v2 < v1) throw new RangeError('Na diluição, o volume final não pode ser menor que o inicial.');
  return {c2: c1 * v1 / v2, moles: c1 * v1 / 1000, water: v2 - v1, factor: v2 / v1};
}
export function idealGas(n, celsius, volume) {
  positive(n, 'Quantidade de matéria'); positive(volume, 'Volume');
  if (!Number.isFinite(celsius) || celsius <= -273.15) throw new RangeError('A temperatura deve superar o zero absoluto.');
  const kelvin = celsius + 273.15;
  return {kelvin, pressure: n * R * kelvin / volume};
}
export function strongPH(concentration, kind = 'acid') {
  positive(concentration, 'Concentração');
  if (!['acid', 'base'].includes(kind)) throw new RangeError('Selecione ácido ou base.');
  const major = (concentration + Math.hypot(concentration, 2 * Math.sqrt(KW))) / 2;
  const h = kind === 'acid' ? major : KW / major;
  return {h, oh: KW / h, ph: -Math.log10(h), poh: -Math.log10(KW / h)};
}
export function reaction(h2, o2) {
  if (![h2, o2].every(v => Number.isInteger(v) && v >= 0)) throw new RangeError('Use números inteiros não negativos.');
  const extent = Math.min(Math.floor(h2 / 2), o2);
  const limiting = h2 === 2 * o2 ? 'Proporção estequiométrica' : h2 < 2 * o2 ? 'H₂' : 'O₂';
  return {water: extent * 2, leftH2: h2 - extent * 2, leftO2: o2 - extent, extent, limiting};
}
export const ELEMENTS = [
  ['H','Hidrogênio',[1]],['He','Hélio',[2]],['Li','Lítio',[2,1]],['Be','Berílio',[2,2]],
  ['B','Boro',[2,3]],['C','Carbono',[2,4]],['N','Nitrogênio',[2,5]],['O','Oxigênio',[2,6]],
  ['F','Flúor',[2,7]],['Ne','Neônio',[2,8]],['Na','Sódio',[2,8,1]],['Mg','Magnésio',[2,8,2]],
  ['Al','Alumínio',[2,8,3]],['Si','Silício',[2,8,4]],['P','Fósforo',[2,8,5]],['S','Enxofre',[2,8,6]],
  ['Cl','Cloro',[2,8,7]],['Ar','Argônio',[2,8,8]],['K','Potássio',[2,8,8,1]],['Ca','Cálcio',[2,8,8,2]]
];
