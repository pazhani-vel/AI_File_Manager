export interface FileDetail {
  filename: string;
  size: number;
  updatedAt: string;
  extension: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  actionTaken?: {
    type: "save";
    filename: string;
  };
}
