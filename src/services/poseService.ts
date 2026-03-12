import * as poseDetection from '@tensorflow-models/pose-detection';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';

export class PoseService {
  private detector: poseDetection.PoseDetector | null = null;

  async init() {
    // Ensure the backend is ready
    await tf.ready();
    // Explicitly set backend to webgl to avoid issues with uninitialized backends
    await tf.setBackend('webgl');
    
    const model = poseDetection.SupportedModels.MoveNet;
    this.detector = await poseDetection.createDetector(model, {
      modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
    });
  }

  async estimatePose(video: HTMLVideoElement) {
    if (!this.detector) return null;
    const poses = await this.detector.estimatePoses(video);
    return poses.length > 0 ? poses[0] : null;
  }

  static calculateAngle(p1: poseDetection.Keypoint, p2: poseDetection.Keypoint, p3: poseDetection.Keypoint) {
    const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
    let angle = Math.abs((radians * 180.0) / Math.PI);
    if (angle > 180.0) angle = 360 - angle;
    return angle;
  }
}

export const poseService = new PoseService();
