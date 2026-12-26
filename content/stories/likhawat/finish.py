"""python finish.py <drawn picture> <name> <Real-ESRGAN x2 .pth> <Depth-Anything-V2-Small folder>     Sharpens to 1080x1920 and works out how far away everything is."""
import sys, numpy as np, torch
from PIL import Image, ImageFilter
from spandrel import ModelLoader
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
src, name, esr, da = sys.argv[1:]; im = Image.open(src).convert('RGB'); torch.set_num_threads(4)
with torch.no_grad():
    m = ModelLoader(device='cpu').load_from_file(esr).model.eval(); x = torch.from_numpy(np.asarray(im).copy()).permute(2, 0, 1)[None].float() / 255; H = x.shape[2]; parts = []
    for a in range(0, H, 256):  # in strips, to stay inside memory
        lo, hi = max(0, a - 16), min(H, a + 272); y = m(x[:, :, lo:hi]); parts.append(y[:, :, (a - lo) * 2: (min(H, a + 256) - lo) * 2])
    big = Image.fromarray((torch.cat(parts, 2)[0].permute(1, 2, 0).clamp(0, 1).numpy() * 255).round().astype(np.uint8)).resize((1080, 1920), Image.LANCZOS)
    big = Image.blend(big, im.resize((1080, 1920), Image.LANCZOS), .25)  # keep a little of the original softness, or skin turns to plastic
    p = AutoImageProcessor.from_pretrained(da); d = AutoModelForDepthEstimation.from_pretrained(da)(**p(im, return_tensors='pt')).predicted_depth[0].numpy()
lo, hi = np.percentile(d, 1), np.percentile(d, 99); d = Image.fromarray((np.clip((d - lo) / (hi - lo), 0, 1) * 255).astype(np.uint8)).resize((540, 960), Image.BICUBIC).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(5))
big.save(f'pictures/{name}.jpg', quality=90); d.save(f'pictures/{name}.depth.jpg', quality=88); print(name, 'finished')
