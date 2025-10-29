// Lightweight module shims to silence TS2307 for packages without types in the
// editor environment. These are development-only and safe to keep until the
// editor/tsserver picks up the real types from node_modules.

declare module 'sonner' {
  export const toast: any;
  export function Toaster(...args: any[]): any;
  export default { toast };
}

declare module 'react-camera-pro' {
  import * as React from 'react';
  export interface CameraProps {
    aspectRatio?: number;
    facingMode?: 'user' | 'environment';
    errorMessages?: Record<string, string>;
    onTakePhoto?: (data: string) => void;
  }
  export class Camera extends React.Component<CameraProps> {
    takePhoto(): string | null;
  }
  export default Camera;
}
