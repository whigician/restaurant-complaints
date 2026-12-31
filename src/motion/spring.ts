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

  /** Move towards the target for a moment. Long gaps, as after switching tabs, are cut short. */
  step(target: number, seconds: number): number {
    const dt = Math.min(seconds, 0.033);
    this.speed += ((target - this.value) * this.stiffness - this.speed * this.damping) * dt;
    this.value += this.speed * dt;
    return this.value;
  }

  jump(value: number): number {
    this.speed = 0;
    return (this.value = value);
  }
}
