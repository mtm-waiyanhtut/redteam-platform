export type EnvironmentType = "staging" | "production";
export type WorkspaceStatusType = "active" | "archived";

export interface WorkspaceTargetInput {
  name: string;
  base_url: string;
  environment: EnvironmentType;
}

export interface WorkspaceTargetResponse {
  id: string;
  workspace_id: string;
  name: string;
  base_url: string;
  environment: string;
  is_verified: boolean;
  created_at: string;
}

export interface WorkspaceCreateInput {
  name: string;
  description?: string;
  target?: WorkspaceTargetInput | null;
}

export interface WorkspaceUpdateInput {
  name?: string;
  description?: string;
  status?: WorkspaceStatusType;
}

export interface WorkspaceResponse {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  status: string;
  target: WorkspaceTargetResponse | null;
  created_at: string;
  updated_at: string;
}
