
export interface PlantDiagnosis {
  plantName: string;
  scientificName: string;
  healthStatus: 'Healthy' | 'Diseased' | 'Unknown';
  diseaseName?: string;
  confidenceScore: number;
  symptoms: string[];
  possibleCauses: string[];
  treatmentPlan: string[];
  preventativeMeasures: string[];
  additionalNotes: string;
}

export interface AnalysisState {
  isAnalyzing: boolean;
  result: PlantDiagnosis | null;
  error: string | null;
  imagePreview: string | null;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  image: string;
  diagnosis: PlantDiagnosis;
}
