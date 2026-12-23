export {};

declare global {
  interface Window {
    __openAgent?: (topicId?: string | null) => void;
    __openPomo?: (title: string) => void;
  }
}
