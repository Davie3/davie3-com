import { STAR_CONFIG } from '@/constants/config/animation-config';

import type { CanvasStar } from '@/types/config-types';

/**
 * Sprite cache entry containing pre-rendered canvas element.
 */
type SpriteCache = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
};

/**
 * Pre-render star and nebula sprites to offscreen canvases for massive performance gains.
 * Instead of drawing 2000 radial gradients per frame, we draw pre-rendered images.
 */
export class SpriteRenderer {
  private starSprites = new Map<string, SpriteCache>();

  /**
   * Pre-render all unique star variations during initialization.
   * Creates sprites for each size/color combination.
   */
  preRenderStars(): void {
    const layers = ['background', 'middle', 'foreground'] as const;

    layers.forEach((layer) => {
      const sizeConfig = STAR_CONFIG.SIZE_BY_LAYER[layer];
      const colors = STAR_CONFIG.COLORS_BY_LAYER[layer];

      // Create 5 size variations per layer
      const sizeSteps = 5;
      for (let i = 0; i < sizeSteps; i++) {
        const size = sizeConfig.MIN + (i / (sizeSteps - 1)) * (sizeConfig.MAX - sizeConfig.MIN);

        colors.forEach((color) => {
          const key = this.getStarSpriteKey(size, color);
          if (!this.starSprites.has(key)) {
            this.starSprites.set(key, this.createStarSprite(size, color));
          }
        });
      }
    });
  }

  /**
   * Create a pre-rendered star sprite with radial gradient.
   */
  private createStarSprite(size: number, color: string): SpriteCache {
    const padding = 2; // Extra padding for glow
    const canvasSize = Math.ceil(size * 2) + padding * 2;

    const canvas = document.createElement('canvas');
    canvas.width = canvasSize;
    canvas.height = canvasSize;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get 2D context for star sprite');

    const centerX = canvasSize / 2;
    const centerY = canvasSize / 2;

    // Draw radial gradient (once, stored forever)
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, size);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    return {
      canvas,
      width: canvasSize,
      height: canvasSize,
    };
  }

  /**
   * Draw a star using pre-rendered sprite (10-20x faster than gradients).
   */
  drawStar(
    ctx: CanvasRenderingContext2D,
    star: CanvasStar,
    currentOpacity: number,
    scrollOffset: number,
  ): void {
    const sprite = this.getStarSprite(star);
    if (!sprite) return;

    const x = Math.floor(star.x - sprite.width / 2);
    const y = Math.floor(star.y - scrollOffset - sprite.height / 2);

    ctx.save();
    ctx.globalAlpha = currentOpacity;
    ctx.drawImage(sprite.canvas, x, y);
    ctx.restore();
  }

  /**
   * Get the closest matching pre-rendered sprite from the star's own layer.
   * (Layers share colors, so matching by color alone picked the wrong layer's
   * sizes: foreground stars were capped at the background's 1.5px.)
   */
  private getStarSprite(star: CanvasStar): SpriteCache | undefined {
    const sizeConfig = STAR_CONFIG.SIZE_BY_LAYER[star.layer];
    const sizeSteps = 5;
    let closestSize: number = sizeConfig.MIN;
    let minDiff = Math.abs(star.size - closestSize);

    for (let i = 0; i < sizeSteps; i++) {
      const testSize = sizeConfig.MIN + (i / (sizeSteps - 1)) * (sizeConfig.MAX - sizeConfig.MIN);
      const diff = Math.abs(star.size - testSize);
      if (diff < minDiff) {
        minDiff = diff;
        closestSize = testSize;
      }
    }

    return this.starSprites.get(this.getStarSpriteKey(closestSize, star.color));
  }

  /**
   * Generate cache key for star sprite.
   */
  private getStarSpriteKey(size: number, color: string): string {
    return `${size.toFixed(2)}-${color}`;
  }
}
