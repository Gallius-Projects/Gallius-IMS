export interface Categories {
  id: number;
  name: string;
  abbreviation: string;
  quantity: number;
  createdAt: Date;
}

export type CategoryFormData = Omit<Categories, 'id'>;
