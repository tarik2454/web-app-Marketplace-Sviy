export const districts = [
  'Галицький',
  'Залізничний',
  'Личаківський',
  'Сихівський',
  'Франківський',
  'Шевченківський',
] as const;

export const advertLocations = [
  { value: 'Весь Львів', label: 'Весь Львів' },
  ...districts.map((value) => ({ value, label: value + ' р-н' })),
];
