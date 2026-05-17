export type BasalamSyncRequest = {
  projectId: string;
  settings?: Record<string, unknown> | null;
};

export async function fetchBasalamRecords(input: BasalamSyncRequest) {
  throw new Error(`Basalam API client has not been configured for project ${input.projectId} yet.`);
}
