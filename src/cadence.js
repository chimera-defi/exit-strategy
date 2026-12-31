import {STEP} from './course.js'

// Subtracting successive frame timestamps can leave a tick just short.
// Allow one nanosecond of roundoff and never carry a negative remainder.
const tolerance=1e-9
export const stepDue=pending=>pending>=STEP-tolerance
export const afterStep=pending=>Math.max(0,pending-STEP)
