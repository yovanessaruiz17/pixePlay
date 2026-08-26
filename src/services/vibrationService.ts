class VibrationService {
  private isEnabled: boolean = true;

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  public vibrate(pattern: number | number[]) {
    if (!this.isEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {}
  }

  public tap() {
    this.vibrate(10);
  }

  public medium() {
    this.vibrate(25);
  }

  public success() {
    this.vibrate([15, 30, 20]);
  }

  public error() {
    this.vibrate([40, 50, 40]);
  }

  public record() {
    this.vibrate([30, 40, 30, 40, 50]);
  }
}

export const vibrationService = new VibrationService();
