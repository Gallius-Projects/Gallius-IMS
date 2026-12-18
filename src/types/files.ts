import type { AssetsFields } from './assets';

export interface FilesFields {
  id: number;
  fileName: string;
  originalName: string;
  destination?: string;
  assetId: number;
  inventoryItems: AssetsFields;
  mimeType: string;
  size: number;
  createdAt: Date;
}
