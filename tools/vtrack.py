import sys, json, cv2, numpy as np, glob, os
video=sys.argv[1]; stem=os.path.splitext(os.path.basename(video))[0]
cap=cv2.VideoCapture(video); fps=cap.get(5)
rows=[]
for f in sorted(glob.glob(f'tracks/{stem}_*.json')):
    d=json.load(open(f)); fr=d['frames']; tiles=[]
    for k in np.linspace(0,len(fr)-1,6).astype(int):
        t,x,y,s,r=fr[k]; cap.set(1,int(round(t*fps))); ok,im=cap.read()
        im=cv2.resize(im,(180,320)); cv2.drawMarker(im,(int(x*180),int(y*320)),(0,0,255),cv2.MARKER_CROSS,24,3)
        cv2.circle(im,(int(x*180),int(y*320)),int(18*s),(0,255,255),2)
        cv2.putText(im,f'{os.path.basename(f)[len(stem)+1:-5]} {t:.1f}',(3,14),0,0.45,(0,0,255),1); tiles.append(im)
    rows.append(np.hstack(tiles))
cv2.imwrite(f'src/vtrack_{stem}.jpg',np.vstack(rows))
