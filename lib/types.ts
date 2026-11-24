export interface StudyEvent {
  id: string;
  kind: string;
  key: string;
  data: Record<string, unknown>;
  at: string;
}
export interface PageProps {
  page: string;
  records: StudyEvent[];
  save: (kind: string, key: string, data: Record<string, unknown>) => void;
}
