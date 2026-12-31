/** The longest step that is safe for the stiffest spring here, in seconds. */
const STEP = 0.009;

/**
 * One number on a spring. Motion's own springs drive the interface; this one is for drawings,
 * where dozens of numbers change on every frame and none of them should pass through React.
 */
export class Spring {
  speed = 0;

  constructor(
    public value: number,
    private readonly stiffness = 120,
    private readonly damping = 14,
  ) {}

  /**
   * Move towards the target for a moment. Long gaps, as after switching tabs, are cut short, and
   * the rest is taken in small steps, or a stiff spring would run wild on a slow device.
   */
  step(target: number, seconds: number): number {
    const time = Math.min(seconds, 0.05);
    const steps = Math.ceil(time / STEP);
    const dt = time / steps;
    for (let step = 0; step < steps; step++) {
      this.speed += ((target - this.value) * this.stiffness - this.speed * this.damping) * dt;
      this.value += this.speed * dt;
    }
    return this.value;
  }

  /** The same movement seen in a mirror that stands at `middle`. */
  mirror(middle = 0): void {
    this.value = 2 * middle - this.value;
    this.speed = -this.speed;
  }

  jump(value: number): number {
    this.speed = 0;
    return (this.value = value);
  }
}
