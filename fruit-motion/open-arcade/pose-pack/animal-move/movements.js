/* MIT: original animal-move-game upstream movement detectors, with localization and gentle walking threshold. The frog jump is not used by this site. */
/**
 * Movement Detection - Animal-specific movement detectors
 */

// Movement thresholds
const JUMP_THRESHOLD = 50;      // Pixels moved up to detect jump
const HAND_UP_THRESHOLD = 0.3;  // Wrist above shoulder ratio
const ARM_SPREAD_THRESHOLD = 1.5; // Arm spread ratio
const STEP_THRESHOLD = 16;      // Knee movement for walking

/**
 * Baseline position tracker
 */
export class BaselineTracker {
  constructor() {
    this.baseline = null;
    this.samples = [];
    this.maxSamples = 30;
  }

  /**
   * Update baseline with new pose
   */
  update(pose) {
    if (!pose || !pose.landmarks) return;
    
    // Get hip center Y position
    const leftHip = pose.landmarks[23];
    const rightHip = pose.landmarks[24];
    
    if (!leftHip || !rightHip) return;
    
    const hipY = (leftHip.y + rightHip.y) / 2;
    
    this.samples.push(hipY);
    if (this.samples.length > this.maxSamples) {
      this.samples.shift();
    }
    
    // Calculate baseline as average
    this.baseline = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
  }

  getBaseline() {
    return this.baseline;
  }

  reset() {
    this.samples = [];
    this.baseline = null;
  }
}

/**
 * Detect frog jump movement
 */
export function detectJump(pose, baseline, canvasHeight) {
  if (!pose || !pose.landmarks || !baseline) return { detected: false, progress: 0 };
  
  const leftHip = pose.landmarks[23];
  const rightHip = pose.landmarks[24];
  
  if (!leftHip || !rightHip) return { detected: false, progress: 0 };
  
  const currentY = (leftHip.y + rightHip.y) / 2;
  const threshold = JUMP_THRESHOLD / canvasHeight;
  
  // Calculate how much the person has jumped (Y decreases when jumping)
  const jumpAmount = baseline - currentY;
  const progress = Math.min(1, Math.max(0, jumpAmount / threshold));
  
  return {
    detected: jumpAmount > threshold,
    progress: progress
  };
}

/**
 * Detect penguin walking in place
 */
export function detectWalk(pose, previousPose) {
  if (!pose || !pose.landmarks || !previousPose || !previousPose.landmarks) {
    return { detected: false, progress: 0, stepCount: 0 };
  }
  
  const leftKnee = pose.landmarks[25];
  const rightKnee = pose.landmarks[26];
  const prevLeftKnee = previousPose.landmarks[25];
  const prevRightKnee = previousPose.landmarks[26];
  
  if (!leftKnee || !rightKnee || !prevLeftKnee || !prevRightKnee) {
    return { detected: false, progress: 0, stepCount: 0 };
  }
  
  // Detect alternating knee movements
  const leftKneeMove = Math.abs(leftKnee.y - prevLeftKnee.y);
  const rightKneeMove = Math.abs(rightKnee.y - prevRightKnee.y);
  
  const threshold = STEP_THRESHOLD / 480; // Normalize
  const progress = Math.min(1, (leftKneeMove + rightKneeMove) / (threshold * 2));
  
  return {
    detected: leftKneeMove > threshold || rightKneeMove > threshold,
    progress: progress
  };
}

/**
 * Detect monkey hands up movement
 */
export function detectHandsUp(pose) {
  if (!pose || !pose.landmarks) return { detected: false, progress: 0 };
  
  const leftWrist = pose.landmarks[15];
  const rightWrist = pose.landmarks[16];
  const leftShoulder = pose.landmarks[11];
  const rightShoulder = pose.landmarks[12];
  const nose = pose.landmarks[0];
  
  if (!leftWrist || !rightWrist || !leftShoulder || !rightShoulder) {
    return { detected: false, progress: 0 };
  }
  
  // Check if both wrists are above shoulders
  const leftHandUp = leftWrist.y < leftShoulder.y;
  const rightHandUp = rightWrist.y < rightShoulder.y;
  
  // Calculate progress based on how high hands are
  let progress = 0;
  if (nose) {
    const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const wristY = Math.min(leftWrist.y, rightWrist.y);
    const targetY = nose.y - 0.1; // Slightly above head
    
    const range = shoulderY - targetY;
    const current = shoulderY - wristY;
    progress = Math.min(1, Math.max(0, current / range));
  }
  
  return {
    detected: leftHandUp && rightHandUp,
    progress: progress
  };
}

/**
 * Detect bird wing flap (arms spread wide)
 */
export function detectArmSpread(pose) {
  if (!pose || !pose.landmarks) return { detected: false, progress: 0 };
  
  const leftWrist = pose.landmarks[15];
  const rightWrist = pose.landmarks[16];
  const leftShoulder = pose.landmarks[11];
  const rightShoulder = pose.landmarks[12];
  const leftElbow = pose.landmarks[13];
  const rightElbow = pose.landmarks[14];
  
  if (!leftWrist || !rightWrist || !leftShoulder || !rightShoulder) {
    return { detected: false, progress: 0 };
  }
  
  // Calculate arm spread width
  const armWidth = Math.abs(leftWrist.x - rightWrist.x);
  const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
  
  const spreadRatio = armWidth / shoulderWidth;
  const progress = Math.min(1, spreadRatio / ARM_SPREAD_THRESHOLD);
  
  // Arms should be roughly horizontal (elbows at shoulder height)
  let isHorizontal = true;
  if (leftElbow && rightElbow) {
    const elbowHeightDiff = Math.abs(leftElbow.y - leftShoulder.y) + 
                            Math.abs(rightElbow.y - rightShoulder.y);
    isHorizontal = elbowHeightDiff < 0.2; // Tolerance
  }
  
  return {
    detected: spreadRatio > ARM_SPREAD_THRESHOLD && isHorizontal,
    progress: progress
  };
}

/**
 * Animal movement configurations
 */
export const ANIMALS = {
  frog: {
    emoji: '🐸',
    name: 'Katak',
    action: 'Lompat!',
    instruction: 'Lompat seperti aku!',
    detector: 'jump',
    requiredHoldTime: 300, // ms to hold the pose
    celebrationMessage: 'Lompatan yang bagus!'
  },
  penguin: {
    emoji: '🐧',
    name: '小企鹅',
    action: '原地踏步',
    instruction: '像企鹅一样轻轻原地踏步',
    detector: 'walk',
    requiredHoldTime: 2000, // Keep walking for 2 seconds
    celebrationMessage: '企鹅走得真棒！'
  },
  monkey: {
    emoji: '🐵',
    name: '小猴子',
    action: '举起双手',
    instruction: '像猴子一样舒适地举手',
    detector: 'handsUp',
    requiredHoldTime: 1000,
    celebrationMessage: '小猴举得真棒！'
  },
  bird: {
    emoji: '🐦',
    name: '小鸟',
    action: '张开翅膀',
    instruction: '像小鸟一样舒展双臂',
    detector: 'armSpread',
    requiredHoldTime: 1000,
    celebrationMessage: '小鸟展翅成功！'
  }
};
