/**
 * Image Compression & Resize Models
 * 
 * Interfaces and enums for frontend-backend communication
 */

/**
 * Supported image formats
 */
export enum ImageFormat {
  JPEG = 'jpeg',
  JPG = 'jpg',
  PNG = 'png',
  WEBP = 'webp'
}

/**
 * Request model for resizing by exact dimensions
 * 
 * Rules:
 * - If BOTH width AND height provided → aspect ratio disabled (stretch/squeeze)
 * - If ONLY ONE dimension provided → aspect ratio must be true (auto-calculate)
 */
export interface ResizeByDimensionsRequest {
  /**
   * Target width in pixels (0 or omitted = auto-calculate)
   */
  width: number;

  /**
   * Target height in pixels (0 or omitted = auto-calculate)
   */
  height: number;

  /**
   * Output image format (optional, defaults to original)
   */
  format?: string;

  /**
   * Preserve aspect ratio
   * - Forced to true if only one dimension provided
   * - Forced to false if both dimensions provided
   */
  maintainAspectRatio: boolean;
}

/**
 * Request model for resizing by target file size
 * 
 * Features:
 * - Automatically maintains aspect ratio
 * - Uses binary-search quality optimization
 * - Size guaranteed: ≤ target KB, within ±2KB tolerance
 */
export interface ResizeByTargetKBRequest {
  /**
   * Target file size in kilobytes
   */
  targetSizeKB: number;

  /**
   * Output image format (optional, defaults to original)
   */
  format?: string;
}

/**
 * Response model for both resize operations
 * 
 * Contains:
 * - Metadata about both original and output images
 * - File sizes for compression ratio calculation
 * - Dimensions for aspect ratio verification
 * - Download URL for the processed image
 */
export interface ResizeResponse {
  /**
   * Operation success message
   */
  message: string;

  /**
   * Original uploaded filename
   */
  originalFilename: string;

  /**
   * Generated output filename
   */
  outputFilename: string;

  /**
   * Original file size in bytes
   */
  originalSize: number;

  /**
   * Output/processed file size in bytes
   */
  outputSize: number;

  /**
   * Original image width in pixels
   */
  originalWidth: number;

  /**
   * Original image height in pixels
   */
  originalHeight: number;

  /**
   * Output image width in pixels
   */
  outputWidth: number;

  /**
   * Output image height in pixels
   */
  outputHeight: number;

  /**
   * Output format (jpeg, png, webp, etc.)
   */
  format: string;

  /**
   * Download URL for processed image
   * (Presigned URL from R2 or local path)
   */
  downloadUrl: string;
}

/**
 * Derived metric: Compression statistics
 * 
 * Calculate from ResizeResponse:
 * - Compression ratio: (1 - outputSize/originalSize) * 100
 * - Size reduction: (originalSize - outputSize) / 1024 KB
 */
export interface CompressionStats {
  /**
   * Percentage reduction (0-100)
   */
  compressionRatio: number;

  /**
   * Size reduction in KB
   */
  sizeReduction: number;

  /**
   * Aspect ratio maintained
   */
  aspectRatioPreserved: boolean;
}