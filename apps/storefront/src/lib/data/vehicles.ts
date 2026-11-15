export interface VehicleMake {
  slug: string
  name: string
  models: string[]
}

/** Довідник марок і моделей для підбору двигуна (мок-шар). */
export const vehicleMakes: VehicleMake[] = [
  { slug: 'bmw', name: 'BMW', models: ['3 Series', '5 Series', 'X1', 'X3'] },
  {
    slug: 'volkswagen',
    name: 'Volkswagen',
    models: ['Golf', 'Passat', 'Tiguan', 'Touareg'],
  },
  { slug: 'audi', name: 'Audi', models: ['A4', 'A6', 'Q5', 'Q7'] },
  {
    slug: 'mercedes-benz',
    name: 'Mercedes-Benz',
    models: ['C-Class', 'E-Class', 'GLC', 'Sprinter'],
  },
  { slug: 'renault', name: 'Renault', models: ['Megane', 'Scenic', 'Trafic', 'Duster'] },
  { slug: 'skoda', name: 'Skoda', models: ['Octavia', 'Superb', 'Kodiaq', 'Yeti'] },
]

export const vehicleYears: number[] = Array.from({ length: 20 }, (_, index) => 2025 - index)

/** Варіанти «двигуна» для підбору: об'єм і паливо. */
export const engineOptions: string[] = [
  '1.5 дизель',
  '1.6 дизель',
  '2.0 дизель',
  '2.0 бензин',
  '2.1 дизель',
  '3.0 дизель',
  '3.0 бензин',
]

export const engineVolumes: string[] = ['1.5 л', '1.6 л', '2.0 л', '2.1 л', '3.0 л']
