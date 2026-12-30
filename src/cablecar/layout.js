// Double-ended Union Line 18. Rails run in X. Road is Y=0, camera at +Z.
// Four lateral open bays, a central cabin, and turning space on each end.
export const car={length:8.51,width:2.62,sill:1.425,deck:.69,rail:1.25,ceiling:3.26}
export const posts=[-3.96,-2.86,-1.77,-.59,.59,1.77,2.86,3.96]
export const windows=posts.slice(1).map((right,i)=>(posts[i]+right)/2)
