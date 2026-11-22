export interface Herb {
  id: string;
  name: string;
  slug: string;
  sanskrit_name: string | null;
  scientific_name: string | null;
  summary: string | null;
  common_uses: string[] | null;
  how_to_use: string | null;
  cautions: string | null;
  source_note: string | null;
  image_url: string | null;
  image_credit: string | null;
  image_license: string | null;
  image_source_url: string | null;
  published: boolean;
  created_at: string;
}
