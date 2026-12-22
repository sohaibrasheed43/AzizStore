import cv2, numpy as np, sys
src, dst = sys.argv[1], sys.argv[2]
im = cv2.imread(src, cv2.IMREAD_UNCHANGED)
if im.shape[2] == 4: im = im[:, :, :3]
pad = 30
bgc = np.median(np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]]), axis=0)
im = cv2.copyMakeBorder(im, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=bgc.tolist())
h, w = im.shape[:2]
# rough mask: pixels clearly different from the background colour or saturated
d = np.sqrt(((im.astype(float) - bgc) ** 2).sum(-1))
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
mask[(d > 22) | (hsv[..., 1] > 45)] = cv2.GC_PR_FGD
mask[(d > 60) & (hsv[..., 1] > 60)] = cv2.GC_FGD
mask[:pad // 2, :] = mask[-pad // 2:, :] = cv2.GC_BGD; mask[:, :pad // 2] = mask[:, -pad // 2:] = cv2.GC_BGD
# shadows: grey, low saturation, darker than bg -> background
mask[(hsv[..., 1] < 30) & (d < 70)] = cv2.GC_PR_BGD
bgm, fgm = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(im, mask, None, bgm, fgm, 8, cv2.GC_INIT_WITH_MASK)
fg = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
# keep the largest blob, fill holes, smooth edge
n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
fg = np.where(lab == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8)
cs, _ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
fg = cv2.drawContours(np.zeros_like(fg), cs, -1, 255, -1)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
out = np.dstack([im, fg])
cv2.imwrite(dst, out)
