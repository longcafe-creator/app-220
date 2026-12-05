export type FeatureId =
  | 'home'
  | 'faq'
  | 'ipay'
  | 'game'
  | 'savings'
  | 'loan'
  | 'products'
  | 'branches';

export interface GuideStep {
  stepNumber: number;
  text: string;
  image: string;
}

export interface FaqGuide {
  id: string;
  title: string;
  shortDesc: string;
  videoUrl: string;
  steps: GuideStep[];
}

export interface ProductItem {
  id: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  image: string;
}

export interface BranchLocation {
  stt: number;
  branch: string;
  name: string;
  address: string;
  phone: string;
  telHref: string;
  image: string;
  mapsUrl: string;
  hours: string;
}
